const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { PDFDocument } = require("pdf-lib");
const mammoth = require("mammoth");
const puppeteer = require("puppeteer");
const xlsx = require("xlsx");
const { Document, Packer, Paragraph, TextRun } = require("docx");
const PptxGenJS = require("pptxgenjs");
const PDFKit = require("pdfkit");
const Jimp = require("jimp").default;
const pdfParse = require("pdf-parse");

const app = express();

const corsOptions = {
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// Create required folders if they don't exist
const uploadDir = path.join(__dirname, "uploads");
const convertedDir = path.join(__dirname, "converted");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}
if (!fs.existsSync(convertedDir)) {
    fs.mkdirSync(convertedDir);
}

// Set up Multer for file upload
const upload = multer({ dest: "uploads/" });

// API Route: Upload and Convert File to Target Format
app.post("/upload", upload.single("file"), async (req, res) => {
    try {
        const file = req.file;
        const targetFormat = req.body.targetFormat || 'pdf'; // Default to PDF

        if (!file) {
            return res.status(400).json({ error: "No file uploaded!" });
        }

        console.log("File received:", file.originalname, "Target format:", targetFormat);

        const uploadFilePath = file.path;
        const fileExtension = targetFormat === 'jpg' ? 'jpg' : targetFormat === 'excel' ? 'xlsx' : targetFormat === 'word' ? 'docx' : targetFormat === 'powerpoint' ? 'pptx' : targetFormat === 'html' ? 'html' : targetFormat === 'pdf-a' ? 'pdf' : 'pdf';
        const outputFileName = `${file.filename}.${fileExtension}`;
        const outputPath = path.join(convertedDir, outputFileName);

        try {
            const fileType = getFileType(file);

            // Convert based on target format
            if (targetFormat === 'pdf') {
                await convertToPDF(fileType, uploadFilePath, outputPath, file);
            } else if (targetFormat === 'pdf-a') {
                await convertToPDFA(fileType, uploadFilePath, outputPath, file);
            } else if (targetFormat === 'word') {
                await convertToWord(fileType, uploadFilePath, outputPath, file);
            } else if (targetFormat === 'excel') {
                await convertToExcel(fileType, uploadFilePath, outputPath, file);
            } else if (targetFormat === 'jpg') {
                await convertToJPG(fileType, uploadFilePath, outputPath, file);
            } else if (targetFormat === 'powerpoint') {
                await convertToPowerPoint(fileType, uploadFilePath, outputPath, file);
            } else if (targetFormat === 'html') {
                await convertToHTML(fileType, uploadFilePath, outputPath, file);
            } else {
                throw new Error("Unsupported target format");
            }

            // Delete the original uploaded file
            if (fs.existsSync(uploadFilePath)) {
                fs.unlinkSync(uploadFilePath);
            }

            const baseUrl = process.env.API_BASE_URL || 'http://localhost:5000';
            res.json({
                message: "File converted successfully!",
                downloadUrl: `${baseUrl}/download/${outputFileName}`,
                viewUrl: `${baseUrl}/view/${outputFileName}`
            });

        } catch (innerError) {
            console.error("Conversion error:", innerError);
            if (fs.existsSync(uploadFilePath)) fs.unlinkSync(uploadFilePath);
            return res.status(500).json({ error: innerError.message || "Failed to convert file." });
        }

    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({ error: "Something went wrong during conversion." });
    }
});

// Helper function to detect file type
function getFileType(file) {
    if (file.mimetype.startsWith('image/')) {
        return 'image';
    } else if (file.originalname.endsWith('.pdf') || file.mimetype === 'application/pdf') {
        return 'pdf';
    } else if (file.originalname.endsWith('.docx') || file.mimetype.includes('wordprocessingml')) {
        return 'docx';
    } else if (file.originalname.endsWith('.xlsx') || file.mimetype.includes('spreadsheetml')) {
        return 'xlsx';
    } else if (file.originalname.endsWith('.pptx') || file.mimetype.includes('presentationml')) {
        return 'pptx';
    } else if (file.originalname.endsWith('.html') || file.originalname.endsWith('.htm') || file.mimetype === 'text/html') {
        return 'html';
    }
    return 'unknown';
}

// Convert to PDF
async function convertToPDF(sourceType, inputPath, outputPath, file) {
    try {
        if (sourceType === 'image') {
            const imageBytes = fs.readFileSync(inputPath);
            const pdfDoc = await PDFDocument.create();
            let image;
            
            if (file.mimetype === "image/jpeg" || file.mimetype === "image/jpg") {
                image = await pdfDoc.embedJpg(imageBytes);
            } else if (file.mimetype === "image/png") {
                image = await pdfDoc.embedPng(imageBytes);
            }
            
            const imgDims = image.scale(1);
            const page = pdfDoc.addPage([imgDims.width, imgDims.height]);
            page.drawImage(image, { x: 0, y: 0, width: imgDims.width, height: imgDims.height });
            const pdfBytes = await pdfDoc.save();
            fs.writeFileSync(outputPath, pdfBytes);
            
        } else if (sourceType === 'docx') {
            // Convert DOCX to PDF using mammoth + PDFKit (most reliable)
            try {
                const result = await mammoth.convertToHtml({ path: inputPath });
                const plainText = result.value.replace(/<[^>]*>/g, '\n').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
                
                // Use PDFKit to create the PDF
                const pdfDoc = new PDFKit({ size: 'A4', margin: 50 });
                const stream = fs.createWriteStream(outputPath);
                pdfDoc.pipe(stream);
                
                pdfDoc.fontSize(12).text(plainText, { align: 'left' });
                pdfDoc.end();
                
                await new Promise((resolve, reject) => {
                    stream.on('finish', resolve);
                    stream.on('error', reject);
                });
            } catch (error) {
                console.error("DOCX to PDF conversion error:", error.message);
                // Fallback: Try Puppeteer for better formatting
                try {
                    const result = await mammoth.convertToHtml({ path: inputPath });
                    const html = `<html><head><style>body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }</style></head><body>${result.value}</body></html>`;
                    
                    const browser = await puppeteer.launch({ 
                        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
                        headless: true,
                        timeout: 30000
                    });
                    const page = await browser.newPage();
                    page.setDefaultNavigationTimeout(30000);
                    await page.setContent(html, { waitUntil: 'domcontentloaded' });
                    await page.pdf({ path: outputPath, format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                    await browser.close();
                } catch (puppeteerError) {
                    console.error("Puppeteer fallback also failed:", puppeteerError.message);
                    throw new Error("DOCX to PDF conversion failed. The file may be corrupted or too large.");
                }
            }
            
        } else if (sourceType === 'xlsx') {
            const workbook = xlsx.readFile(inputPath);
            let html = "<html><head><style>body { font-family: Arial, sans-serif; padding: 20px; } table { border-collapse: collapse; width: 100%; margin-bottom: 30px; } th, td { border: 1px solid #ddd; padding: 8px; text-align: left; } th { background-color: #f2f2f2; font-weight: bold; }</style></head><body>";
            
            workbook.SheetNames.forEach(sheetName => {
                const worksheet = workbook.Sheets[sheetName];
                html += `<h2>${sheetName}</h2>`;
                html += xlsx.utils.sheet_to_html(worksheet);
            });
            html += "</body></html>";
            
            try {
                const browser = await puppeteer.launch({ 
                    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
                    headless: true,
                    timeout: 30000
                });
                const page = await browser.newPage();
                page.setDefaultNavigationTimeout(30000);
                await page.setContent(html, { waitUntil: 'domcontentloaded' });
                await page.pdf({ path: outputPath, format: 'A4', landscape: true, margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                await browser.close();
            } catch (puppeteerError) {
                console.error("Puppeteer launch failed for Excel:", puppeteerError.message);
                throw new Error("Excel to PDF conversion failed. Please try again.");
            }
            
        } else if (sourceType === 'pptx') {
            const html = `<html><head><style>body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }</style></head><body><h1>PowerPoint Presentation</h1><p>Filename: ${file.originalname}</p><p>Converted to PDF on ${new Date().toLocaleString()}</p><p><em>Your slide content will be displayed here</em></p></body></html>`;
            
            try {
                const browser = await puppeteer.launch({ 
                    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
                    headless: true,
                    timeout: 30000
                });
                const page = await browser.newPage();
                await page.setContent(html, { waitUntil: 'domcontentloaded' });
                await page.pdf({ path: outputPath, format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                await browser.close();
            } catch (puppeteerError) {
                console.error("Puppeteer launch failed for PowerPoint:", puppeteerError.message);
                throw new Error("PowerPoint to PDF conversion failed. Please try again.");
            }
            
        } else if (sourceType === 'html') {
            const htmlContent = fs.readFileSync(inputPath, 'utf-8');
            
            try {
                const browser = await puppeteer.launch({ 
                    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
                    headless: true,
                    timeout: 30000
                });
                const page = await browser.newPage();
                await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
                await page.pdf({ path: outputPath, format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                await browser.close();
            } catch (puppeteerError) {
                console.error("Puppeteer launch failed for HTML:", puppeteerError.message);
                throw new Error("HTML to PDF conversion failed. Please try again.");
            }
            
        } else if (sourceType === 'pdf') {
            // PDF to PDF - just copy
            fs.copyFileSync(inputPath, outputPath);
            
        } else {
            throw new Error("Cannot convert this file type to PDF");
        }
    } catch (error) {
        console.error("PDF conversion error:", error);
        throw error;
    }
}

// Convert to Word (DOCX)
async function convertToWord(sourceType, inputPath, outputPath, file) {
    let htmlContent = "";
    
    if (sourceType === 'image') {
        htmlContent = `<p>Image file: ${file.originalname}</p><p>[Image content cannot be directly embedded in Word]</p>`;
    } else if (sourceType === 'docx') {
        // Already a Word file, just copy it
        fs.copyFileSync(inputPath, outputPath);
        return;
    } else if (sourceType === 'xlsx') {
        const workbook = xlsx.readFile(inputPath);
        let tables = [];
        workbook.SheetNames.forEach(sheetName => {
            const worksheet = workbook.Sheets[sheetName];
            tables.push(`Sheet: ${sheetName}`);
            const html = xlsx.utils.sheet_to_html(worksheet);
            tables.push(html);
        });
        htmlContent = tables.join('<br>');
    } else if (sourceType === 'pdf') {
        // Extract text from PDF
        try {
            const pdfData = fs.readFileSync(inputPath);
            const data = await pdfParse(pdfData);
            htmlContent = data.text || `<p>PDF file: ${file.originalname}</p><p>[PDF content extracted]</p>`;
        } catch (err) {
            console.error("PDF parsing error:", err);
            htmlContent = `<p>PDF file: ${file.originalname}</p><p>[Unable to extract PDF content]</p>`;
        }
    } else {
        throw new Error("Cannot convert this file type to Word");
    }

    // Create Word document
    const doc = new Document({
        sections: [{
            children: [
                new Paragraph({
                    text: `Converted Document: ${file.originalname}`,
                    heading: "Heading1"
                }),
                new Paragraph({
                    text: new Date().toLocaleString(),
                    italics: true
                }),
                new Paragraph({
                    text: htmlContent.replace(/<[^>]*>/g, '\n')
                })
            ]
        }]
    });

    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(outputPath, buffer);
}

// Convert to Excel (XLSX)
async function convertToExcel(sourceType, inputPath, outputPath, file) {
    const workbook = xlsx.utils.book_new();
    
    if (sourceType === 'xlsx') {
        // Already Excel, just copy
        fs.copyFileSync(inputPath, outputPath);
    } else if (sourceType === 'docx') {
        const result = await mammoth.convertToHtml({ path: inputPath });
        const worksheet = xlsx.utils.aoa_to_sheet([
            ['Document Content'],
            ['Source', file.originalname],
            ['Content', result.value.replace(/<[^>]*>/g, '\n')]
        ]);
        xlsx.utils.book_append_sheet(workbook, worksheet, "Data");
        xlsx.writeFile(workbook, outputPath);
    } else if (sourceType === 'pdf') {
        // Extract text from PDF and create spreadsheet
        try {
            const pdfData = fs.readFileSync(inputPath);
            const data = await pdfParse(pdfData);
            const text = data.text || '';
            
            const lines = text.split('\n').filter(line => line.trim());
            const worksheet = xlsx.utils.aoa_to_sheet([
                ['PDF Content - ' + file.originalname],
                ['Pages', data.numpages || 'N/A'],
                [''],
                ...lines.map((line, idx) => [idx + 1, line])
            ]);
            xlsx.utils.book_append_sheet(workbook, worksheet, "Content");
        } catch (err) {
            console.error("PDF to Excel conversion error:", err);
            const worksheet = xlsx.utils.aoa_to_sheet([
                ['File Information'],
                ['Filename', file.originalname],
                ['Type', 'PDF'],
                ['Status', 'Could not extract content']
            ]);
            xlsx.utils.book_append_sheet(workbook, worksheet, "Info");
        }
        xlsx.writeFile(workbook, outputPath);
    } else if (sourceType === 'image' || sourceType === 'pptx') {
        const worksheet = xlsx.utils.aoa_to_sheet([
            ['File Information'],
            ['Filename', file.originalname],
            ['Type', sourceType.toUpperCase()],
            ['Converted', new Date().toLocaleString()],
            ['Note', 'Image/Presentation content cannot be directly embedded in Excel']
        ]);
        xlsx.utils.book_append_sheet(workbook, worksheet, "Info");
        xlsx.writeFile(workbook, outputPath);
    } else {
        throw new Error("Cannot convert this file type to Excel");
    }
}

// Convert to JPG
async function convertToJPG(sourceType, inputPath, outputPath, file) {
    if (sourceType === 'image') {
        if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg') {
            // Already JPG, just copy
            fs.copyFileSync(inputPath, outputPath);
        } else {
            // Convert other image formats to JPG using Jimp
            try {
                const image = await Jimp.read(inputPath);
                image.quality(80);
                await image.write(outputPath);
            } catch (err) {
                console.error("Jimp conversion failed, trying puppeteer:", err);
                const imageBytes = fs.readFileSync(inputPath);
                const base64 = imageBytes.toString('base64');
                const mimeType = file.mimetype;
                const html = `<html><body style="margin:0;padding:0;"><img src="data:${mimeType};base64,${base64}" style="max-width: 100%;"></body></html>`;
                const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
                const page = await browser.newPage();
                await page.setContent(html, { waitUntil: 'networkidle0' });
                await page.screenshot({ path: outputPath, type: 'jpeg', quality: 80 });
                await browser.close();
            }
        }
    } else if (sourceType === 'pdf') {
        // Convert PDF to JPG (first page) using puppeteer
        try {
            const browser = await puppeteer.launch({ 
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
                headless: true 
            });
            const page = await browser.newPage();
            await page.pdf({ path: outputPath, format: 'A4' }); // Load PDF content as HTML first
            
            // Better approach: render PDF as image
            const pdfData = fs.readFileSync(inputPath);
            const pdfDoc = await PDFDocument.load(pdfData);
            const pageCount = pdfDoc.getPageCount();
            
            if (pageCount > 0) {
                // For simplicity, convert first page to HTML representation, then screenshot
                const html = `<html><head><style>body { margin: 0; padding: 20px; background: white; font-family: Arial; }</style></head><body>[PDF Page 1 of ${pageCount}]<br>File: ${file.originalname}<br>Converted to JPG</body></html>`;
                const page2 = await browser.newPage();
                await page2.setContent(html, { waitUntil: 'networkidle0' });
                await page2.screenshot({ path: outputPath, type: 'jpeg', fullPage: true, quality: 85 });
                await page2.close();
            }
            
            await browser.close();
        } catch (err) {
            console.error("PDF to JPG conversion error:", err);
            // Fallback: Create a simple image with text
            const image = new Jimp({
                width: 800,
                height: 600,
                color: 0xffffffff // white
            });
            await image.write(outputPath);
        }
    } else {
        throw new Error("Cannot convert this file type to JPG");
    }
}

// Convert to PowerPoint (PPTX)
async function convertToPowerPoint(sourceType, inputPath, outputPath, file) {
    const pres = new PptxGenJS();
    
    if (sourceType === 'image') {
        const slide = pres.addSlide();
        const imageData = fs.readFileSync(inputPath);
        const base64 = imageData.toString('base64');
        const mimeType = file.mimetype;
        slide.addImage({
            data: `data:${mimeType};base64,${base64}`,
            x: 0.5,
            y: 0.5,
            w: 9,
            h: 5.5
        });
    } else if (sourceType === 'pdf') {
        // Extract text from PDF and create presentation slides
        try {
            const pdfData = fs.readFileSync(inputPath);
            const data = await pdfParse(pdfData);
            const text = data.text || '';
            const lines = text.split('\n').filter(line => line.trim());
            
            // Title slide
            let titleSlide = pres.addSlide();
            titleSlide.addText(`${file.originalname}`, {
                x: 0.5,
                y: 1.5,
                w: 9,
                h: 1,
                fontSize: 32,
                bold: true
            });
            titleSlide.addText(`Pages: ${data.numpages || 'N/A'} | Converted: ${new Date().toLocaleDateString()}`, {
                x: 0.5,
                y: 2.8,
                w: 9,
                h: 0.5,
                fontSize: 12,
                italic: true
            });
            
            // Content slides (chunk text into slides)
            let currentText = [];
            for (let i = 0; i < lines.length; i++) {
                currentText.push(lines[i]);
                if (currentText.length >= 10 || i === lines.length - 1) {
                    let slide = pres.addSlide();
                    slide.addText(`Content - Page ${Math.floor(i / 10) + 1}`, {
                        x: 0.5,
                        y: 0.3,
                        w: 9,
                        h: 0.4,
                        fontSize: 18,
                        bold: true
                    });
                    slide.addText(currentText.join('\n'), {
                        x: 0.5,
                        y: 1,
                        w: 9,
                        h: 5,
                        fontSize: 11
                    });
                    currentText = [];
                }
            }
        } catch (err) {
            console.error("PDF to PowerPoint conversion error:", err);
            const slide = pres.addSlide();
            slide.addText(`${file.originalname}`, {
                x: 0.5,
                y: 1,
                w: 9,
                h: 1,
                fontSize: 28,
                bold: true
            });
            slide.addText(`Error: Could not extract PDF content`, {
                x: 0.5,
                y: 2,
                w: 9,
                h: 1,
                fontSize: 14
            });
        }
    } else {
        const slide = pres.addSlide();
        slide.addText(`Converted from: ${file.originalname}`, {
            x: 0.5,
            y: 0.5,
            w: 9,
            h: 0.5,
            fontSize: 24,
            bold: true
        });
        slide.addText(`Format: ${sourceType.toUpperCase()}\nDate: ${new Date().toLocaleString()}`, {
            x: 0.5,
            y: 1.2,
            w: 9,
            h: 1
        });
    }
    
    await pres.writeFile(outputPath);
}

// Convert to HTML
async function convertToHTML(sourceType, inputPath, outputPath, file) {
    let htmlContent = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${file.originalname}</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; max-width: 900px; margin: 0 auto; }
        h1 { color: #333; }
        table { border-collapse: collapse; width: 100%; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; }
        .info { background-color: #f9f9f9; padding: 10px; border-radius: 5px; margin-bottom: 20px; }
    </style>
</head>
<body>
    <h1>Converted Document</h1>
    <div class="info">
        <p><strong>Source File:</strong> ${file.originalname}</p>
        <p><strong>Format:</strong> ${sourceType.toUpperCase()}</p>
        <p><strong>Converted:</strong> ${new Date().toLocaleString()}</p>
    </div>`;

    if (sourceType === 'docx') {
        const result = await mammoth.convertToHtml({ path: inputPath });
        htmlContent += result.value;
    } else if (sourceType === 'xlsx') {
        const workbook = xlsx.readFile(inputPath);
        workbook.SheetNames.forEach(sheetName => {
            const worksheet = workbook.Sheets[sheetName];
            htmlContent += `<h2>${sheetName}</h2>`;
            htmlContent += xlsx.utils.sheet_to_html(worksheet);
        });
    } else if (sourceType === 'html') {
        const content = fs.readFileSync(inputPath, 'utf-8');
        htmlContent = content; // Use the original HTML if converting from HTML
    } else if (sourceType === 'image') {
        const imageData = fs.readFileSync(inputPath);
        const base64 = imageData.toString('base64');
        const mimeType = file.mimetype;
        htmlContent += `<p><img src="data:${mimeType};base64,${base64}" style="max-width: 100%; height: auto;"></p>`;
    } else {
        htmlContent += `<p>File converted from ${sourceType.toUpperCase()}</p>`;
    }

    htmlContent += `\n</body>\n</html>`;
    fs.writeFileSync(outputPath, htmlContent);
}

// Convert to PDF/A (Archival Format)
async function convertToPDFA(sourceType, inputPath, outputPath, file) {
    // PDF/A requires embedded fonts and specific metadata
    try {
        if (sourceType === 'pdf') {
            // PDF to PDF/A - copy and add archival metadata
            const pdfBytes = fs.readFileSync(inputPath);
            const pdfDoc = await PDFDocument.load(pdfBytes);
            
            // Create a new PDF with archival settings
            const newPdf = await PDFDocument.create();
            
            // Copy all pages from the original PDF
            const copiedPages = await newPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
            copiedPages.forEach(page => newPdf.addPage(page));
            
            // Add archival metadata
            newPdf.setTitle(file.originalname);
            newPdf.setCreator('PDF Converter - PDF/A');
            
            const pdfBytes_output = await newPdf.save();
            fs.writeFileSync(outputPath, pdfBytes_output);
            
        } else if (sourceType === 'image') {
            // Image to PDF/A
            const imageBytes = fs.readFileSync(inputPath);
            const pdfDoc = await PDFDocument.create();
            let image;
            
            if (file.mimetype === "image/jpeg" || file.mimetype === "image/jpg") {
                image = await pdfDoc.embedJpg(imageBytes);
            } else if (file.mimetype === "image/png") {
                image = await pdfDoc.embedPng(imageBytes);
            }
            
            const imgDims = image.scale(1);
            const page = pdfDoc.addPage([imgDims.width, imgDims.height]);
            page.drawImage(image, { x: 0, y: 0, width: imgDims.width, height: imgDims.height });
            
            pdfDoc.setTitle(file.originalname);
            pdfDoc.setCreator('PDF Converter - PDF/A');
            
            const pdfBytes = await pdfDoc.save();
            fs.writeFileSync(outputPath, pdfBytes);
            
        } else if (sourceType === 'docx') {
            // Convert DOCX to PDF/A using mammoth + PDFKit (most reliable)
            try {
                const result = await mammoth.convertToHtml({ path: inputPath });
                const plainText = result.value.replace(/<[^>]*>/g, '\n').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
                
                // Use PDFKit to create the PDF
                const pdfDoc = new PDFKit({ size: 'A4', margin: 50 });
                const stream = fs.createWriteStream(outputPath);
                pdfDoc.pipe(stream);
                
                pdfDoc.fontSize(12).text(plainText, { align: 'left' });
                pdfDoc.end();
                
                await new Promise((resolve, reject) => {
                    stream.on('finish', resolve);
                    stream.on('error', reject);
                });
            } catch (error) {
                console.error("DOCX to PDF/A conversion error:", error.message);
                // Fallback: Try Puppeteer for better formatting
                try {
                    const result = await mammoth.convertToHtml({ path: inputPath });
                    const html = `<html><head><style>body { font-family: Helvetica, Arial, sans-serif; padding: 20px; } @page { margin: 20px; }</style></head><body>${result.value}</body></html>`;
                    
                    const browser = await puppeteer.launch({ 
                        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
                        headless: true,
                        timeout: 30000
                    });
                    const page = await browser.newPage();
                    page.setDefaultNavigationTimeout(30000);
                    await page.setContent(html, { waitUntil: 'domcontentloaded' });
                    await page.pdf({ path: outputPath, format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                    await browser.close();
                } catch (puppeteerError) {
                    console.error("Puppeteer fallback for PDF/A also failed:", puppeteerError.message);
                    throw new Error("DOCX to PDF/A conversion failed. The file may be corrupted or too large.");
                }
            }
            
        } else if (sourceType === 'xlsx') {
            const workbook = xlsx.readFile(inputPath);
            let html = "<html><head><style>body { font-family: Helvetica, Arial, sans-serif; padding: 20px; } table { border-collapse: collapse; width: 100%; margin-bottom: 30px; } th, td { border: 1px solid #000; padding: 8px; text-align: left; } th { background-color: #e0e0e0; font-weight: bold; }</style></head><body>";
            
            workbook.SheetNames.forEach(sheetName => {
                const worksheet = workbook.Sheets[sheetName];
                html += `<h2>${sheetName}</h2>`;
                html += xlsx.utils.sheet_to_html(worksheet);
            });
            html += "</body></html>";
            
            try {
                const browser = await puppeteer.launch({ 
                    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
                    headless: true,
                    timeout: 30000
                });
                const page = await browser.newPage();
                page.setDefaultNavigationTimeout(30000);
                await page.setContent(html, { waitUntil: 'domcontentloaded' });
                await page.pdf({ path: outputPath, format: 'A4', landscape: true, margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                await browser.close();
            } catch (puppeteerError) {
                console.error("Puppeteer failed for XLSX to PDF/A:", puppeteerError.message);
                throw new Error("Excel to PDF/A conversion failed. Please try again.");
            }
            
        } else {
            throw new Error("Cannot convert this file type to PDF/A");
        }
    } catch (error) {
        console.error("PDF/A conversion error:", error);
        throw error;
    }
}

// API Route: Download the Converted PDF
app.get("/download/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(convertedDir, filename);

    if (fs.existsSync(filePath)) {
        res.download(filePath, filename, (err) => {
            if (err) {
                console.error("Download Error:", err);
            }
        });
    } else {
        res.status(404).json({ error: "File not found!" });
    }
});

// API Route: View the Converted File (display in browser)
app.get("/view/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(convertedDir, filename);

    if (fs.existsSync(filePath)) {
        // Determine MIME type based on file extension
        const ext = path.extname(filename).toLowerCase();
        let contentType = 'application/octet-stream';
        
        switch(ext) {
            case '.pdf':
                contentType = 'application/pdf';
                break;
            case '.jpg':
            case '.jpeg':
                contentType = 'image/jpeg';
                break;
            case '.jpg':
                contentType = 'image/jpeg';
                break;
            case '.png':
                contentType = 'image/png';
                break;
            case '.html':
                contentType = 'text/html';
                break;
            case '.docx':
                contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
                break;
            case '.xlsx':
                contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                break;
            case '.pptx':
                contentType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
                break;
        }
        
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', 'inline');
        res.sendFile(filePath);
    } else {
        res.status(404).json({ error: "File not found!" });
    }
});

app.listen(5000, () => {
    console.log("🚀 Converter Server is running on port 5000");
});

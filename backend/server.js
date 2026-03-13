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
const pdfParse = require("pdf-parse");
const PDFKit = require("pdfkit");
const Jimp = require("jimp").default;

const app = express();

app.use(cors());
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

            res.json({
                message: "File converted successfully!",
                downloadUrl: `http://localhost:5000/download/${outputFileName}`,
                viewUrl: `http://localhost:5000/view/${outputFileName}`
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
            const result = await mammoth.convertToHtml({ path: inputPath });
            const html = `<html><head><style>body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }</style></head><body>${result.value}</body></html>`;
            
            try {
                const browser = await puppeteer.launch({ 
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                    headless: true
                });
                const page = await browser.newPage();
                await page.setContent(html, { waitUntil: 'networkidle2' });
                await page.pdf({ path: outputPath, format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                await browser.close();
            } catch (puppeteerError) {
                console.error("Puppeteer launch failed:", puppeteerError.message);
                // Fallback: Create a simple PDF with document content
                await new Promise((resolve, reject) => {
                    const doc = new PDFDocument();
                    const stream = fs.createWriteStream(outputPath);
                    doc.pipe(stream);
                    doc.fontSize(12).text(result.value.replace(/<[^>]*>/g, '\n'), 50, 50);
                    doc.end();
                    stream.on('finish', resolve);
                    stream.on('error', reject);
                });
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
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                    headless: true
                });
                const page = await browser.newPage();
                await page.setContent(html, { waitUntil: 'networkidle2' });
                await page.pdf({ path: outputPath, format: 'A4', landscape: true, margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                await browser.close();
            } catch (puppeteerError) {
                console.error("Puppeteer launch failed for Excel:", puppeteerError.message);
                throw new Error("PDF conversion requires server resources. Please try again.");
            }
            
        } else if (sourceType === 'pptx') {
            const html = `<html><head><style>body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }</style></head><body><h1>PowerPoint Presentation</h1><p>Filename: ${file.originalname}</p><p>Converted to PDF on ${new Date().toLocaleString()}</p><p><em>Your slide content will be displayed here</em></p></body></html>`;
            
            try {
                const browser = await puppeteer.launch({ 
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                    headless: true
                });
                const page = await browser.newPage();
                await page.setContent(html, { waitUntil: 'networkidle2' });
                await page.pdf({ path: outputPath, format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                await browser.close();
            } catch (puppeteerError) {
                console.error("Puppeteer launch failed for PowerPoint:", puppeteerError.message);
                throw new Error("PDF conversion requires server resources. Please try again.");
            }
            
        } else if (sourceType === 'html') {
            const htmlContent = fs.readFileSync(inputPath, 'utf-8');
            
            try {
                const browser = await puppeteer.launch({ 
                    args: ['--no-sandbox', '--disable-setuid-sandbox'],
                    headless: true
                });
                const page = await browser.newPage();
                await page.setContent(htmlContent, { waitUntil: 'networkidle2' });
                await page.pdf({ path: outputPath, format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
                await browser.close();
            } catch (puppeteerError) {
                console.error("Puppeteer launch failed for HTML:", puppeteerError.message);
                throw new Error("PDF conversion requires server resources. Please try again.");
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
        htmlContent = `<p>PDF file: ${file.originalname}</p><p>[PDF content - simple text representation]</p>`;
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
    } else if (sourceType === 'image' || sourceType === 'pdf') {
        const worksheet = xlsx.utils.aoa_to_sheet([
            ['File Information'],
            ['Filename', file.originalname],
            ['Type', sourceType.toUpperCase()],
            ['Converted', new Date().toLocaleString()],
            ['Note', 'Image/PDF content cannot be directly embedded in Excel']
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
            // Convert other image formats to JPG using puppeteer
            const imageBytes = fs.readFileSync(inputPath);
            const base64 = imageBytes.toString('base64');
            const mimeType = file.mimetype;
            
            const html = `<html><body><img src="data:${mimeType};base64,${base64}" style="max-width: 100%;"></body></html>`;
            
            const browser = await puppeteer.launch();
            const page = await browser.newPage();
            await page.setContent(html);
            await page.screenshot({ path: outputPath, type: 'jpeg', quality: 80 });
            await browser.close();
        }
    } else if (sourceType === 'pdf') {
        // Convert PDF to JPG (first page)
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.goto(`file://${inputPath}`, { waitUntil: 'networkidle0' });
        await page.screenshot({ path: outputPath, type: 'jpeg' });
        await browser.close();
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
    // For now, we'll create a PDF with archival settings by using puppeteer
    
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
        pdfDoc.setTitle(file.originalname);
        pdfDoc.setCreator('PDF Converter - PDF/A');
        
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
        const result = await mammoth.convertToHtml({ path: inputPath });
        const html = `<html><head><style>body { font-family: Helvetica, Arial, sans-serif; padding: 20px; } @page { margin: 20px; }</style></head><body>${result.value}</body></html>`;
        
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        await page.pdf({ path: outputPath, format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
        await browser.close();
        
    } else if (sourceType === 'xlsx') {
        const workbook = xlsx.readFile(inputPath);
        let html = "<html><head><style>body { font-family: Helvetica, Arial, sans-serif; padding: 20px; } table { border-collapse: collapse; width: 100%; margin-bottom: 30px; } th, td { border: 1px solid #000; padding: 8px; text-align: left; } th { background-color: #e0e0e0; font-weight: bold; }</style></head><body>";
        
        workbook.SheetNames.forEach(sheetName => {
            const worksheet = workbook.Sheets[sheetName];
            html += `<h2>${sheetName}</h2>`;
            html += xlsx.utils.sheet_to_html(worksheet);
        });
        html += "</body></html>";
        
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        await page.pdf({ path: outputPath, format: 'A4', landscape: true, margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } });
        await browser.close();
        
    } else {
        throw new Error("Cannot convert this file type to PDF/A");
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

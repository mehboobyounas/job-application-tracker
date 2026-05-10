const Document = require('../models/Document');
const Application = require('../models/Application');
const path = require('path');
const fs = require('fs');

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please select a document.');
    }

    const { category, applicationId } = req.body;

    const document = await Document.create({
      user: req.user._id,
      application: applicationId || null,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      category: category || 'other',
    });

    // Link document to application if provided
    if (applicationId) {
      await Application.findByIdAndUpdate(applicationId, {
        $push: { documents: document._id },
      });
    }

    res.status(201).json(document);
  } catch (error) {
    next(error);
  }
};

const getDocuments = async (req, res, next) => {
  try {
    const { category } = req.query;
    const query = { user: req.user._id };

    if (category && category !== 'all') {
      query.category = category;
    }

    const documents = await Document.find(query)
      .populate('application', 'company position')
      .sort({ createdAt: -1 });

    res.json(documents);
  } catch (error) {
    next(error);
  }
};

const downloadDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!document) {
      res.status(404);
      throw new Error('Document not available.');
    }

    const filePath = path.resolve(document.filePath);

    if (!fs.existsSync(filePath)) {
      res.status(404);
      throw new Error('File not found on server.');
    }

    res.download(filePath, document.originalName);
  } catch (error) {
    next(error);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!document) {
      res.status(404);
      throw new Error('Document not found.');
    }

    // Remove file from disk
    const filePath = path.resolve(document.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove reference from application
    if (document.application) {
      await Application.findByIdAndUpdate(document.application, {
        $pull: { documents: document._id },
      });
    }

    await Document.findByIdAndDelete(req.params.id);

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadDocument, getDocuments, downloadDocument, deleteDocument };

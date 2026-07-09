const cloudinary = require('cloudinary').v2
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const sharp = require('sharp')

const hasCloudinary = process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })
}

// ─── Local Storage Fallback with Sharp Compression ───────────────────────────
const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}

function SharpStorage(opts) {
  this.getDestination = opts.destination;
  this.options = opts.options || {};
}

SharpStorage.prototype._handleFile = function _handleFile(req, file, cb) {
  this.getDestination(req, file, (err, folderPath) => {
    if (err) return cb(err);
    
    const isSvgOrIco = file.mimetype === 'image/svg+xml' || file.mimetype === 'image/x-icon' || file.originalname.endsWith('.ico');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    
    if (isSvgOrIco) {
      const ext = path.extname(file.originalname);
      const filename = file.fieldname + '-' + uniqueSuffix + ext;
      const finalPath = path.join(folderPath, filename);
      const outStream = fs.createWriteStream(finalPath);
      file.stream.pipe(outStream);
      outStream.on('error', cb);
      outStream.on('finish', () => {
        cb(null, { destination: folderPath, filename, path: finalPath, size: outStream.bytesWritten });
      });
      return;
    }

    const filename = file.fieldname + '-' + uniqueSuffix + '.webp';
    const finalPath = path.join(folderPath, filename);
    const outStream = fs.createWriteStream(finalPath);
    
    let transform = sharp();
    
    if (this.options.width || this.options.height) {
      transform = transform.resize(
        this.options.width || null, 
        this.options.height || null, 
        { 
          fit: this.options.crop || 'inside', 
          withoutEnlargement: true 
        }
      );
    }
    
    // Compress and convert to webp
    transform = transform.webp({ quality: 80, effort: 4 });
    
    file.stream.pipe(transform).pipe(outStream);
    
    outStream.on('error', cb);
    outStream.on('finish', () => {
      cb(null, {
        destination: folderPath,
        filename: filename,
        path: finalPath,
        size: outStream.bytesWritten
      });
    });
  });
};

SharpStorage.prototype._removeFile = function _removeFile(req, file, cb) {
  fs.unlink(file.path, cb);
};

const createLocalDiskStorage = (folderName, options = {}) => {
  const uploadPath = path.join(__dirname, '../../public/uploads', folderName)
  ensureDir(uploadPath)

  return new SharpStorage({
    destination: (req, file, cb) => cb(null, uploadPath),
    options
  });
}

// ─── Custom Cloudinary + Sharp Storage Engine ─────────────────────────────────
// Compresses image with Sharp BEFORE uploading to Cloudinary
function CloudinarySharpStorage(opts) {
  this.cloudinaryInstance = opts.cloudinary;
  this.folder = opts.folder;
  this.sharpOptions = opts.sharpOptions || {};
}

CloudinarySharpStorage.prototype._handleFile = function (req, file, cb) {
  const folder = this.folder;
  const sharpOptions = this.sharpOptions;
  const isSvgOrIco =
    file.mimetype === 'image/svg+xml' ||
    file.mimetype === 'image/x-icon' ||
    file.originalname.endsWith('.ico');

  // SVG / ICO → upload raw (no sharp conversion)
  if (isSvgOrIco) {
    const uploadStream = this.cloudinaryInstance.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return cb(error);
        cb(null, { path: result.secure_url, filename: result.public_id, size: result.bytes });
      }
    );
    file.stream.pipe(uploadStream);
    return;
  }

  // Raster images → Sharp compress → Cloudinary
  let transform = sharp();

  if (sharpOptions.width || sharpOptions.height) {
    transform = transform.resize(
      sharpOptions.width || null,
      sharpOptions.height || null,
      { fit: sharpOptions.crop || 'inside', withoutEnlargement: true }
    );
  }

  // Convert to WebP at quality 80 before sending
  transform = transform.webp({ quality: 80, effort: 4 });

  const uploadStream = this.cloudinaryInstance.uploader.upload_stream(
    { folder, format: 'webp', resource_type: 'image' },
    (error, result) => {
      if (error) return cb(error);
      cb(null, { path: result.secure_url, filename: result.public_id, size: result.bytes });
    }
  );

  file.stream.pipe(transform).pipe(uploadStream);
};

CloudinarySharpStorage.prototype._removeFile = function (req, file, cb) {
  this.cloudinaryInstance.uploader.destroy(file.filename, cb);
};

const createCloudinarySharpStorage = (folder, sharpOptions = {}) =>
  new CloudinarySharpStorage({ cloudinary, folder, sharpOptions });

// ─── Storage Configurations ───────────────────────────────────────────────────
// Products
const productStorage = hasCloudinary
  ? createCloudinarySharpStorage('smart-clothing/products', { width: 800, height: 800, crop: 'inside' })
  : createLocalDiskStorage('products', { width: 800, height: 800, crop: 'inside' })

// Categories
const categoryStorage = hasCloudinary
  ? createCloudinarySharpStorage('smart-clothing/categories', { width: 400, height: 400, crop: 'cover' })
  : createLocalDiskStorage('categories', { width: 400, height: 400, crop: 'cover' })

// Reviews
const reviewStorage = hasCloudinary
  ? createCloudinarySharpStorage('smart-clothing/reviews', { width: 600 })
  : createLocalDiskStorage('reviews', { width: 600 })

// System (Logos, Favicons)
const systemStorage = hasCloudinary
  ? createCloudinarySharpStorage('smart-clothing/system')
  : createLocalDiskStorage('system')

// Helper function to map local file to URL structure similar to Cloudinary
const mapLocalFileToCloudinaryFormat = (req, file, folder) => {
  if (!file) return null;
  if (hasCloudinary) {
    return { url: file.path, publicId: file.filename }
  }
  const fileUrl = `/uploads/${folder}/${file.filename}`
  return { url: fileUrl, publicId: file.filename } 
}

// ─── Multer upload middleware ─────────────────────────────────────────────────
exports.uploadProduct = multer({
  storage: productStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
})

exports.uploadCategory = multer({
  storage: categoryStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
})

exports.uploadReview = multer({
  storage: reviewStorage,
  limits: { fileSize: 3 * 1024 * 1024 },
})

exports.uploadSystem = multer({
  storage: systemStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
})

// ─── Formatter to unify the req.file / req.files output ──────────────────────
exports.formatUploadedImage = (req, file, folder) => {
  return mapLocalFileToCloudinaryFormat(req, file, folder)
}

// ─── Delete an image ─────────────────────────────────────────────────────────
exports.deleteImage = async (publicId, folder) => {
  if (!publicId) return
  try {
    if (hasCloudinary) {
      await cloudinary.uploader.destroy(publicId)
    } else {
      const filePath = path.join(__dirname, '../../public/uploads', folder, publicId)
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }
    }
  } catch (err) {
    console.error(`[ImageDelete] Failed to delete ${publicId}:`, err.message)
  }
}

exports.deleteImages = async (images = [], folder) => {
  if (!images.length) return
  const deletions = images
    .filter((img) => img?.publicId)
    .map((img) => exports.deleteImage(img.publicId, folder))
  await Promise.allSettled(deletions)
}

module.exports.cloudinary = cloudinary
module.exports.hasCloudinary = hasCloudinary

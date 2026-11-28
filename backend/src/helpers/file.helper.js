const fs = require('fs/promises');
const path = require('path');

const deletePhysicalFile = async (relativeFilePath) => {
  if (!relativeFilePath) return;

  try {
    const cleanPath = relativeFilePath.startsWith('/')
      ? relativeFilePath.slice(1)
      : relativeFilePath;
    const absolutePath = path.join(__dirname, '../../', cleanPath);

    await fs.unlink(absolutePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error(`Gagal menghapus file fisik (${relativeFilePath}):`, error.message);
    }
  }
};

module.exports = {
  deletePhysicalFile,
};
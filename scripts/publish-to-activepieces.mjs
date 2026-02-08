import fs from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import axios from 'axios';
import FormData from 'form-data';

const API_URL = (process.env.AP_API_URL || 'https://ap.gardenofpeaceproject.org/api').replace(/\/$/, '');
const API_KEY = process.env.AP_API_KEY;

if (!API_KEY) {
  console.error('Missing AP_API_KEY environment variable.');
  process.exit(1);
}

const packageJson = JSON.parse(
  await readFile(path.resolve(process.cwd(), 'package.json'), 'utf-8'),
);

const tarballName = `${packageJson.name.replace('@', '').replace('/', '-')}-${packageJson.version}.tgz`;
const tarballPath = path.resolve(process.cwd(), tarballName);

if (!fs.existsSync(tarballPath)) {
  console.error(`Tarball not found at ${tarballPath}. Run npm run pack:piece first.`);
  process.exit(1);
}

const formData = new FormData();
formData.append('pieceArchive', fs.createReadStream(tarballPath));
formData.append('pieceName', packageJson.name);
formData.append('pieceVersion', packageJson.version);
formData.append('packageType', 'ARCHIVE');
formData.append('scope', 'PLATFORM');

try {
  await axios.post(`${API_URL}/v1/pieces`, formData, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      ...formData.getHeaders(),
    },
    maxBodyLength: Infinity,
  });
  console.log(`Published ${packageJson.name}@${packageJson.version} to ${API_URL}`);
} catch (error) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) {
      console.log(`Piece ${packageJson.name}@${packageJson.version} is already published.`);
      process.exit(0);
    }
    console.error(`Publish failed: ${error.response?.status} ${error.response?.statusText}`);
    console.error(error.response?.data);
    process.exit(1);
  }
  console.error('Unexpected publish error:', error);
  process.exit(1);
}

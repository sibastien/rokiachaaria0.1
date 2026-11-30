import * as path from 'path';
import * as fs from 'fs';

function resolveProjectRoot(): string {
  if (fs.existsSync(path.resolve(process.cwd(), 'uploads'))) {
    return process.cwd();
  }
  if (fs.existsSync(path.resolve(process.cwd(), '../uploads'))) {
    return path.resolve(process.cwd(), '..');
  }
  return path.resolve(__dirname, '../../..');
}

export const projectRoot = resolveProjectRoot();
export const uploadsDir = path.join(projectRoot, 'uploads');
export const audioUploadDir = path.join(uploadsDir, 'audio');
export const contentDir = path.join(projectRoot, 'content');
export const articlesJsonPath = path.join(contentDir, 'articles', 'articles.json');
export const assessmentsJsonPath = path.join(contentDir, 'assessments.json');
export const robotsTxtPath = path.join(projectRoot, 'robots.txt');
export const seoMetadataJsonPath = path.join(contentDir, 'seo_metadata.json');
export const seoRedirectsJsonPath = path.join(contentDir, 'seo_redirects.json');
export const seoIndexingLogsJsonPath = path.join(contentDir, 'seo_indexing_logs.json');

// services/githubService.js
const axios = require('axios');

class GitHubService {
  constructor() {
    this.baseURL = 'https://api.github.com';
    this.token = process.env.GITHUB_TOKEN;
    this.owner = process.env.GITHUB_REPO_OWNER; // set in env
    this.repo = process.env.GITHUB_REPO_NAME;   // set in env
    this.branch = process.env.GITHUB_BRANCH || 'main';

    this.axiosInstance = axios.create({
      baseURL: this.baseURL,
      headers: {
        Authorization: this.token ? `token ${this.token}` : undefined,
        Accept: 'application/vnd.github.v3+json',
        'User-Agent': 'Alpha-Knowledge-Platform'
      }
    });
  }

  async createOrUpdateFile({ path, content, sha = null, message }) {
    const url = `/repos/${this.owner}/${this.repo}/contents/${path}`;

    const base64Content = Buffer.from(content, 'utf8').toString('base64');

    const body = {
      message,
      content: base64Content,
      branch: this.branch,
    };

    if (sha) {
      body.sha = sha;
    }

    try {
      const response = await this.axiosInstance.put(url, body);
      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
  async fetchMarkdownByPath(path) {
    return this.getFileContent(path);
  }
  async getFileContent(path) {
    const url = `/repos/${this.owner}/${this.repo}/contents/${path}?ref=${this.branch}`;

    try {
      const response = await this.axiosInstance.get(url);
      if (response.data.encoding === 'base64') {
        const content = Buffer.from(response.data.content, 'base64').toString('utf8');
        return { success: true, content, sha: response.data.sha };
      }
      return { success: false, error: 'Unexpected encoding' };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    }
  }
}

module.exports = new GitHubService();

const axios = require('axios');

class GitHubService {
    constructor() {
        this.baseURL = 'https://api.github.com';
        this.token = process.env.GITHUB_TOKEN;
    }

    async fetchMarkdown(githubUrl) {
        try {
            // Parse GitHub URL to get owner, repo, and path
            const match = githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)\/blob\/[^\/]+\/(.+)/);
            if (!match) {
                throw new Error('Invalid GitHub URL format');
            }

            const [, owner, repo, path] = match;
            const apiUrl = `${this.baseURL}/repos/${owner}/${repo}/contents/${path}`;

            const response = await axios.get(apiUrl, {
                headers: {
                    'Authorization': `token ${this.token}`,
                    'Accept': 'application/vnd.github.v3+json'
                }
            });

            if (response.data.encoding === 'base64') {
                return Buffer.from(response.data.content, 'base64').toString('utf-8');
            }

            return response.data.content;
        } catch (error) {
            throw new Error('Failed to fetch GitHub content: ' + error.message);
        }
    }

    async validateGitHubUrl(url) {
        try {
            await this.fetchMarkdown(url);
            return true;
        } catch (error) {
            return false;
        }
    }
}

module.exports = new GitHubService();

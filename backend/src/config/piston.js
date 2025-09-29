const axios = require('axios');

class PistonService {
    constructor() {
        this.baseURL = process.env.PISTON_API_URL || 'https://emkc.org/api/v2/piston';
    }

    async executeCode(language, code, stdin = '') {
        try {
            const response = await axios.post(`${this.baseURL}/execute`, {
                language: language,
                version: '*',
                files: [{
                    name: 'main',
                    content: code
                }],
                stdin: stdin,
                compile_timeout: 10000,
                run_timeout: 3000,
                compile_memory_limit: -1,
                run_memory_limit: -1
            });

            return {
                success: true,
                output: response.data.run.stdout,
                error: response.data.run.stderr,
                compile_output: response.data.compile?.stdout || '',
                compile_error: response.data.compile?.stderr || '',
                exitCode: response.data.run.code
            };
        } catch (error) {
            return {
                success: false,
                error: 'Code execution failed: ' + error.message,
                output: '',
                compile_output: '',
                compile_error: '',
                exitCode: 1
            };
        }
    }

    async getSupportedLanguages() {
        try {
            const response = await axios.get(`${this.baseURL}/runtimes`);
            return response.data;
        } catch (error) {
            throw new Error('Failed to fetch supported languages: ' + error.message);
        }
    }
}

module.exports = new PistonService();

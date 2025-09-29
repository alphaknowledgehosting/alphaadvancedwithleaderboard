// services/pistonService.js
const axios = require('axios');

class PistonService {
    constructor() {
        this.baseURL = process.env.PISTON_API_URL || 'https://emkc.org/api/v2/piston';
    }

    // Execute complete code directly (already combined starter + driver)
    async executeCode(language, completeCode, stdin = '') {
        try {
            console.log('🚀 Executing complete code for', language);
            console.log('📝 Code length:', completeCode.length);
            
            const response = await axios.post(`${this.baseURL}/execute`, {
                language: this.mapLanguageForPiston(language),
                version: '*',
                files: [
                    {
                        name: this.getFileName(language),
                        content: completeCode
                    }
                ],
                stdin,
                compile_timeout: 10000,
                run_timeout: 5000,
                compile_memory_limit: -1,
                run_memory_limit: -1
            });

            const { compile, run } = response.data;

            return {
                success: true,
                language: language,
                version: response.data.version,
                compile: {
                    stdout: compile?.stdout || '',
                    stderr: compile?.stderr || '',
                    code: compile?.code || 0
                },
                run: {
                    stdout: run?.stdout || '',
                    stderr: run?.stderr || '',
                    code: run?.code || 0,
                    signal: run?.signal || null
                },
                isSuccess: run?.signal !== 'SIGKILL' && run?.code === 0,
                executionTime: run?.runtime || null,
                memoryUsed: run?.memory || null
            };
        } catch (error) {
            console.error('❌ Code execution failed:', error.message);
            return {
                success: false,
                error: 'Code execution failed: ' + error.message,
                compile: {
                    stdout: '',
                    stderr: error.message,
                    code: 1
                },
                run: {
                    stdout: '',
                    stderr: error.message,
                    code: 1,
                    signal: 'SIGKILL'
                },
                isSuccess: false
            };
        }
    }

    // Run test cases with complete combined code
    async runTestCasesDirectly(language, completeCode, testCases = []) {
        const results = [];

        console.log(`🧪 Running ${testCases.length} test cases with complete combined code`);
        console.log('🔗 Combined code preview:', completeCode.substring(0, 200) + '...');

        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            const { input, expectedOutput } = testCase;

            console.log(`🔬 Test case ${i + 1}/${testCases.length}`);

            const result = await this.executeCode(language, completeCode, input);

            const actualOutput = result.run.stdout.trim();
            const expected = expectedOutput.trim();
            const passed = actualOutput === expected;

            console.log(`📊 Test case ${i + 1} result:`, passed ? '✅ PASS' : '❌ FAIL');
            if (!passed) {
                console.log(`   Expected: "${expected}"`);
                console.log(`   Actual: "${actualOutput}"`);
            }

            results.push({
                input,
                expectedOutput: expected,
                actualOutput,
                passed,
                error: result.run.stderr || result.compile.stderr || result.run.signal || null,
                executionTime: result.executionTime || null,
                memoryUsed: result.memoryUsed || null
            });
        }

        const passedCount = results.filter(r => r.passed).length;
        console.log(`🎯 LeetCode style test results: ${passedCount}/${results.length} passed`);

        return results;
    }

    // Helper method: Map language names to Piston API
    mapLanguageForPiston(language) {
        const mapping = {
            'javascript': 'javascript',
            'python': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'c'
        };
        return mapping[language] || language;
    }

    // Helper method: Get file name for language
    getFileName(language) {
        const extensions = {
            'javascript': 'main.js',
            'python': 'main.py',
            'java': 'Solution.java',
            'cpp': 'main.cpp',
            'c': 'main.c'
        };
        return extensions[language] || 'main.txt';
    }

    // Get supported languages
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

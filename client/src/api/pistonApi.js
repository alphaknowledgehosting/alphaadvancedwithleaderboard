import problemApi from './problemApi';

class PistonAPI {
  // Execute code using the problem API wrapper
  async executeCode(language, code, input = '') {
    try {
      return await problemApi.executeCode(code, language, input);
    } catch (error) {
      console.error('Piston API Error:', error);
      throw error;
    }
  }

  // Get supported languages (you can extend this with a direct call if needed)
  getSupportedLanguages() {
    return [
      { name: 'JavaScript', value: 'javascript', ext: '.js' },
      { name: 'Python', value: 'python', ext: '.py' },
      { name: 'Java', value: 'java', ext: '.java' },
      { name: 'C++', value: 'cpp', ext: '.cpp' },
      { name: 'C', value: 'c', ext: '.c' },
      { name: 'Go', value: 'go', ext: '.go' },
      { name: 'Rust', value: 'rust', ext: '.rs' },
      { name: 'TypeScript', value: 'typescript', ext: '.ts' }
    ];
  }

  // Language-specific code templates
  getCodeTemplate(language) {
    const templates = {
      javascript: `function solution(input) {
    // Write your solution here
    return "Hello World";
}

// Test with sample input
console.log(solution("sample input"));`,
      
      python: `def solution(input_str):
    # Write your solution here
    return "Hello World"

# Test with sample input
print(solution("sample input"))`,

      java: `import java.util.*;

public class Solution {
    public static String solution(String input) {
        // Write your solution here
        return "Hello World";
    }
    
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String input = scanner.nextLine();
        System.out.println(solution(input));
        scanner.close();
    }
}`,

      cpp: `#include <iostream>
#include <string>
using namespace std;

string solution(string input) {
    // Write your solution here
    return "Hello World";
}

int main() {
    string input;
    getline(cin, input);
    cout << solution(input) << endl;
    return 0;
}`,

      c: `#include <stdio.h>
#include <string.h>

int main() {
    char input[1000];
    fgets(input, sizeof(input), stdin);
    
    // Write your solution here
    printf("Hello World\\n");
    
    return 0;
}`
    };

    return templates[language] || '// Write your solution here';
  }
}

export default new PistonAPI();

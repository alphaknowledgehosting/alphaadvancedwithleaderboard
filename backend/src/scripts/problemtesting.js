// scripts/problemtesting.js
const mongoose = require('mongoose');
require('dotenv').config();

// Import your models
const Problem = require('../models/Problem');
const Course = require('../models/Course');
const Section = require('../models/Section');
const User = require('../models/User');

// Sample problem data for "Container With Most Water"
const sampleProblemData = {
    title: "Container With Most Water",
    statement: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the maximum amount of water a container can store.

Notice that you may not slant the container.`,
    
    difficulty: "Medium",
    tags: ["array", "two-pointers", "greedy"],
    
    constraints: `n == height.length
2 ≤ n ≤ 10^5
0 ≤ height[i] ≤ 10^4`,
    
    examples: [
        {
            input: "[1,8,6,2,5,4,8,3,7]",
            output: "49",
            explanation: "The above vertical lines are represented by array [1,8,6,2,5,4,8,3,7]. In this case, the max area of water (blue section) the container can contain is 49."
        },
        {
            input: "[1,1]",
            output: "1",
            explanation: "The above vertical lines are represented by array [1,1]. In this case, the max area of water the container can contain is 1."
        },
        {
            input: "[4,3,2,1,4]",
            output: "16",
            explanation: "The maximum area is between the first and last elements: min(4,4) * (4-0) = 4 * 4 = 16."
        }
    ],
    
    testCases: [
        {
            input: "[1,8,6,2,5,4,8,3,7]",
            expectedOutput: "49",
            isHidden: false
        },
        {
            input: "[1,1]",
            expectedOutput: "1",
            isHidden: false
        },
        {
            input: "[4,3,2,1,4]",
            expectedOutput: "16",
            isHidden: false
        },
        {
            input: "[1,2,1]",
            expectedOutput: "2",
            isHidden: true
        },
        {
            input: "[2,3,4,5,18,17,6]",
            expectedOutput: "17",
            isHidden: true
        },
        {
            input: "[1,2,4,3]",
            expectedOutput: "4",
            isHidden: true
        }
    ],
    
    hints: [
        {
            content: "The naive approach would be to check all possible pairs of lines. Can you think of a more efficient approach?",
            xpCost: 10
        },
        {
            content: "Use two pointers technique. Start with the widest container and gradually move towards a narrower but potentially taller container.",
            xpCost: 15
        },
        {
            content: "Always move the pointer pointing to the shorter line. This is because moving the taller line pointer won't increase the area since the area is limited by the shorter line.",
            xpCost: 20
        }
    ],
    
    codeTemplates: [
        {
            language: "cpp",
            functionName: "maxArea",
            starterCode: `    int maxArea(vector<int>& height) {
        // Write your code here
        return 0;
    }`,
            driverCode: `// Driver code - Students can see but cannot edit
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
using namespace std;

class Solution {
public:
{USER_CODE}
};

int main() {
    Solution sol;
    
    string line;
    getline(cin, line);
    
    // Parse array [1,8,6,2,5,4,8,3,7]
    vector<int> height;
    line = line.substr(1, line.length() - 2); // Remove [ and ]
    stringstream ss(line);
    string num;
    while (getline(ss, num, ',')) {
        height.push_back(stoi(num));
    }
    
    int result = sol.maxArea(height);
    cout << result << endl;
    
    return 0;
}`,
            solutionCode: `    int maxArea(vector<int>& height) {
        int left = 0, right = height.size() - 1;
        int maxWater = 0;
        
        while (left < right) {
            int width = right - left;
            int currentHeight = min(height[left], height[right]);
            maxWater = max(maxWater, width * currentHeight);
            
            if (height[left] < height[right]) {
                left++;
            } else {
                right--;
            }
        }
        
        return maxWater;
    }`
        },
        {
            language: "javascript",
            functionName: "maxArea",
            starterCode: `function maxArea(height) {
    // Write your code here
    
}`,
            driverCode: `// Driver code - Students can see but cannot edit
const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

{USER_CODE}

// Input processing and function execution
let input = [];
rl.on('line', (line) => {
    input.push(line.trim());
});

rl.on('close', () => {
    const height = JSON.parse(input[0]);
    const result = maxArea(height);
    console.log(result);
});`,
            solutionCode: `function maxArea(height) {
    let left = 0, right = height.length - 1;
    let maxWater = 0;
    
    while (left < right) {
        const width = right - left;
        const currentHeight = Math.min(height[left], height[right]);
        maxWater = Math.max(maxWater, width * currentHeight);
        
        if (height[left] < height[right]) {
            left++;
        } else {
            right--;
        }
    }
    
    return maxWater;
}`
        },
        {
            language: "python",
            functionName: "maxArea",
            starterCode: `def maxArea(height):
    # Write your code here
    pass`,
            driverCode: `# Driver code - Students can see but cannot edit
import sys
import json

{USER_CODE}

# Input processing and function execution
def main():
    input_data = sys.stdin.read().strip().split('\\n')
    height = json.loads(input_data[0])
    result = maxArea(height)
    print(result)

if __name__ == "__main__":
    main()`,
            solutionCode: `def maxArea(height):
    left, right = 0, len(height) - 1
    max_water = 0
    
    while left < right:
        width = right - left
        current_height = min(height[left], height[right])
        max_water = max(max_water, width * current_height)
        
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1
    
    return max_water`
        },
        {
            language: "java",
            functionName: "maxArea",
            starterCode: `    public int maxArea(int[] height) {
        // Write your code here
        return 0;
    }`,
            driverCode: `// Driver code - Students can see but cannot edit
import java.util.*;
import java.io.*;

public class Solution {
{USER_CODE}
    
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Solution sol = new Solution();
        
        String line = sc.nextLine();
        line = line.substring(1, line.length() - 1); // Remove [ and ]
        String[] parts = line.split(",");
        int[] height = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            height[i] = Integer.parseInt(parts[i].trim());
        }
        
        int result = sol.maxArea(height);
        System.out.println(result);
        
        sc.close();
    }
}`,
            solutionCode: `    public int maxArea(int[] height) {
        int left = 0, right = height.length - 1;
        int maxWater = 0;
        
        while (left < right) {
            int width = right - left;
            int currentHeight = Math.min(height[left], height[right]);
            maxWater = Math.max(maxWater, width * currentHeight);
            
            if (height[left] < height[right]) {
                left++;
            } else {
                right--;
            }
        }
        
        return maxWater;
    }`
        }
    ],
    
    xpReward: 100,
    timeLimit: 2,
    memoryLimit: 256,
    allowedLanguages: ["javascript", "python", "java", "cpp", "c"],
    isVisible: true
};

async function createSampleProblem() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/your-db-name');
        console.log('🔗 Connected to MongoDB');

        // Find or create a sample course WITHOUT specifying category
        // This will use whatever default category is set in your Course schema
        let course = await Course.findOne({ title: "LeetCode Practice" });
        if (!course) {
            course = new Course({
                title: "LeetCode Practice",
                description: "Practice LeetCode-style coding problems",
                // REMOVED category field to avoid enum validation error
                level: "Intermediate",
                isActive: true,
                createdBy: new mongoose.Types.ObjectId() // You might want to use a real admin user ID
            });
            await course.save();
            console.log('📚 Created sample course:', course.title);
        }

        // Find or create a sample section
        let section = await Section.findOne({ 
            title: "Array Problems", 
            courseId: course._id 
        });
        if (!section) {
            section = new Section({
                title: "Array Problems",
                description: "Array manipulation and two-pointer problems",
                courseId: course._id,
                order: 1
            });
            await section.save();
            console.log('📖 Created sample section:', section.title);
        }

        // Find a sample user (admin) or create one
        let admin = await User.findOne({ role: 'Admin' });
        if (!admin) {
            admin = new User({
                name: "Sample Admin",
                email: "admin@example.com",
                password: "hashedpassword", // This should be properly hashed
                role: "Admin",
                isActive: true
            });
            await admin.save();
            console.log('👤 Created sample admin user');
        }

        // Check if problem already exists
        const existingProblem = await Problem.findOne({ 
            title: sampleProblemData.title 
        });
        
        if (existingProblem) {
            console.log('⚠️  Problem already exists:', existingProblem.title);
            console.log('🆔 Problem ID:', existingProblem._id);
            return;
        }

        // Create the problem
        const problemData = {
            ...sampleProblemData,
            courseId: course._id,
            sectionId: section._id,
            createdBy: admin._id
        };

        const problem = new Problem(problemData);
        await problem.save();

        // Add problem to section
        await Section.findByIdAndUpdate(
            section._id,
            { $push: { problems: problem._id } }
        );

        console.log('✅ Successfully created problem:');
        console.log('📋 Title:', problem.title);
        console.log('🆔 Problem ID:', problem._id);
        console.log('🔧 Code Templates:', problem.codeTemplates.length);
        console.log('🧪 Test Cases:', problem.testCases.length);
        console.log('💡 Hints:', problem.hints.length);
        console.log('📚 Course:', course.title);
        console.log('📖 Section:', section.title);
        
        console.log('\n🎉 Sample problem created successfully!');
        console.log(`🔗 You can now access it at: /problems/${problem._id}`);
        
    } catch (error) {
        console.error('❌ Error creating sample problem:', error);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Disconnected from MongoDB');
    }
}

// Run the script
if (require.main === module) {
    createSampleProblem();
}

module.exports = { createSampleProblem, sampleProblemData };

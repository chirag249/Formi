"use strict";
const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;
let currentContainer = null;
// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer');
    // this randomly split the markdown into tokens between 2 and 20 characters long
    // simulates the behavior of an ml model thats giving you weirdly chunked tokens
    const tokens = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }
    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        }
        else {
            clearInterval(toCancel);
        }
    }, 20);
}
/*
Please edit the addToken method to support at least inline codeblocks and codeblocks. Feel free to add any other methods you need.
This starter code does token streaming with no styling right now. Your job is to write the parsing logic to make the styling work.

Note: don't be afraid of using globals for state. For this challenge, speed is preferred over cleanliness.
 */
// Global state variables
let buffer = '';
let inInlineCode = false;
let inCodeBlock = false;
let currentElement = null;
let pendingBackticks = '';
function addToken(token) {
    if (!currentContainer)
        return;
    buffer += token;
    let i = 0;
    while (i < buffer.length) {
        const char = buffer[i];
        if (char === '`') {
            // Count consecutive backticks
            let backtickCount = 0;
            let j = i;
            while (j < buffer.length && buffer[j] === '`') {
                backtickCount++;
                j++;
            }
            // Check if we have enough characters to determine the pattern
            if (backtickCount >= 3 || (backtickCount < 3 && j < buffer.length)) {
                if (backtickCount >= 3) {
                    // Code block toggle
                    if (inCodeBlock) {
                        // End code block
                        inCodeBlock = false;
                        currentElement = null;
                        i = j;
                    }
                    else {
                        // Start code block
                        inCodeBlock = true;
                        currentElement = document.createElement('pre');
                        currentElement.style.backgroundColor = '#f4f4f4';
                        currentElement.style.border = '1px solid #ddd';
                        currentElement.style.padding = '10px';
                        currentElement.style.fontFamily = 'monospace';
                        currentContainer.appendChild(currentElement);
                        i = j;
                    }
                }
                else {
                    // Fewer than 3 backticks (1 or 2)
                    if (inCodeBlock) {
                        // Inside code block: treat backticks as literal content
                        if (currentElement) {
                            currentElement.textContent += buffer.slice(i, j);
                        }
                        i = j;
                    }
                    else {
                        // Not in code block
                        if (backtickCount === 1) {
                            // Inline code toggle
                            if (inInlineCode) {
                                // End inline code
                                inInlineCode = false;
                                currentElement = null;
                                i = j;
                            }
                            else {
                                // Start inline code
                                inInlineCode = true;
                                currentElement = document.createElement('code');
                                currentElement.style.backgroundColor = '#f0f0f0';
                                currentElement.style.padding = '2px 4px';
                                currentElement.style.fontFamily = 'monospace';
                                currentElement.style.border = '1px solid #ddd';
                                currentContainer.appendChild(currentElement);
                                i = j;
                            }
                        }
                        else {
                            // Exactly 2 backticks.
                            // Treat as literal text to prevent stalling
                            const span = document.createElement('span');
                            span.textContent = buffer.slice(i, j);
                            currentContainer.appendChild(span);
                            i = j;
                        }
                    }
                }
            }
            else {
                // Not enough characters, wait for more input
                break;
            }
        }
        else {
            // Regular character
            if (inCodeBlock || inInlineCode) {
                if (currentElement) {
                    currentElement.textContent += char;
                }
            }
            else {
                // Regular text
                const span = document.createElement('span');
                span.textContent = char;
                currentContainer.appendChild(span);
            }
            i++;
        }
    }
    // Remove processed characters from buffer
    buffer = buffer.slice(i);
}
//# sourceMappingURL=MarkdownParser.js.map
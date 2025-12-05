# Kiro Agent Hooks

This directory contains Kiro agent hooks that automate testing and code quality checks during development.

## Available Hooks

### 1. Test on Save (`test-on-save.json`)

**Purpose**: Automatically runs tests when TypeScript/TSX files are saved.

**Configuration**:
- **Trigger**: `onFileSave`
- **File Pattern**: `**/*.{ts,tsx}`
- **Excludes**: Test files (`**/*.test.{ts,tsx}`)
- **Command**: `npm test -- --run --reporter=verbose`

**How it works**: When you save any TypeScript or TSX file (except test files), this hook automatically runs the test suite to verify your changes haven't broken existing functionality.

### 2. Lint and Format on Save (`lint-on-save.json`)

**Purpose**: Automatically runs ESLint to check and fix code quality issues when files are saved.

**Configuration**:
- **Trigger**: `onFileSave`
- **File Pattern**: `**/*.{ts,tsx,js,jsx}`
- **Excludes**: `{node_modules/**,dist/**,build/**}`
- **Command**: `npx eslint --fix`

**How it works**: When you save any JavaScript or TypeScript file, this hook runs ESLint with auto-fix enabled to maintain consistent code quality and style.

## Requirements Validation

These hooks satisfy the following requirements from the spec:

- **Requirement 6.1**: Automatically trigger tests when code files are saved
- **Requirement 6.2**: Provide clear feedback when tests fail
- **Requirement 6.3**: Verify acceptance criteria are addressed
- **Requirement 6.4**: Check for regressions in existing functionality

## Usage

### Enabling/Disabling Hooks

Hooks are enabled by default (`"enabled": true` in the JSON configuration). To disable a hook:

1. Open the hook JSON file
2. Change `"enabled": true` to `"enabled": false`
3. Save the file

### Viewing Hook Status

You can view active hooks in the Kiro IDE:
- Open the Agent Hooks section in the explorer view
- Or use the command palette: "Open Kiro Hook UI"

### Testing Hooks

To verify hooks are working:

1. **Test the test-on-save hook**:
   - Open any `.ts` or `.tsx` file (not a test file)
   - Make a small change (add a comment)
   - Save the file
   - Watch for test execution in the terminal

2. **Test the lint-on-save hook**:
   - Open any `.ts` or `.tsx` file
   - Add some formatting issues (extra spaces, missing semicolons)
   - Save the file
   - ESLint should automatically fix the issues

## Customization

You can customize these hooks by editing the JSON files:

- **Change file patterns**: Modify `filePattern` to target different file types
- **Add exclusions**: Update `excludePattern` to skip certain directories
- **Modify commands**: Change the `command` field to run different tools
- **Add new hooks**: Create new JSON files following the same structure

## Troubleshooting

**Hook not triggering**:
- Check that `"enabled": true` in the hook configuration
- Verify the file you're saving matches the `filePattern`
- Check that the file isn't excluded by `excludePattern`

**Command fails**:
- Ensure the command is installed (e.g., `npm test` requires test scripts in package.json)
- Check terminal output for error messages
- Verify the command works when run manually

**Performance issues**:
- If hooks slow down your workflow, consider disabling them temporarily
- Adjust file patterns to be more specific
- Use faster test commands (e.g., only run affected tests)

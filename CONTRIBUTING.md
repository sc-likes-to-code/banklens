# Contributing to BankLens

First off, thank you for considering contributing to BankLens! It's people like you who make open source projects such a great tool for developers.

## Code of Conduct
This project and everyone participating in it is governed by the [BankLens Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Development Workflow
1. Fork the repository and clone it locally.
2. Create a new branch for your feature or bug fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Set up the development dependencies:
   ```bash
   npm install
   pip install -r requirements.txt
   ```
4. Run the local development server:
   ```bash
   npm run dev
   ```
5. Implement your changes, ensuring that you:
   - Adhere to the existing JavaScript service architectures.
   - Maintain the separation of concerns between renderers, services, and core analytical Python modules.
   - Run the JSON export pipeline to verify files compile cleanly:
     ```bash
     python python/export_json.py
     ```
6. Commit your changes with clear, descriptive commit messages.
7. Push to your branch and submit a Pull Request to the `main` branch.

## Coding Style Rules
- **JavaScript**: Use clean ES6 modules syntax. Keep presentational rendering logic inside `assets/js/renderers/` and data management inside `assets/js/services/`.
- **Python**: Follow PEP 8 guidelines. Write clear docstrings explaining data schemas and output dictionary formats.
- **CSS**: Use Vanilla CSS variables defined in `variables.css`. Avoid ad-hoc styling overrides.

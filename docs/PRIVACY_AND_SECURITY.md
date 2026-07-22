# Privacy and security

The browser importer reads the file selected by the user and does not upload it. Mock responses are generated locally from schemas and a fixed seed. `password`, `token`, `secret`, `apiKey`, and `authorization` keys are redacted before export. The tool does not execute OpenAPI callbacks, remote references, or user-provided scripts.

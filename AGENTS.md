# Ghostwire Autonomous Agent Rules & CLI Rules
- Workspace: C:\Users\Asus\ghostwire-agent (branch agent/workspace)
- Python executable: ALWAYS use "C:\Users\Asus\AppData\Local\Programs\Python\Python313\python.exe" or python. Never invoke py.
- Complete ONLY the first unchecked task in TASKS.md per run.
- Run powershell -ExecutionPolicy Bypass -File scripts/sandbox_verify.ps1 and verify ALL CHECKS PASSED before committing.
- Mark the completed task [x] in TASKS.md, then git add -A, git commit, and git push origin agent/workspace.
## CLI Rules
- Always run `openclaw <subcommand> --help` before unfamiliar CLI commands; use `--name` instead of `--label` for `openclaw cron add`.

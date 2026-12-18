# Antigravity Knowledge & Skills Backup

Bản sao lưu toàn bộ kiến thức, kỹ năng (skills), subagents, tài liệu tham khảo (references), plugins và cấu hình đã học của Antigravity trên máy tính Windows.

## Nội dung đã sao lưu (`config/`)

- **54 Skills** (`config/skills/`): bao gồm `capcut-pc`, `color-grading`, `premiere-motion-graphics`, `premiere-pro-mcp`, `chaojifeng-video-design` (kèm toàn bộ 65 video `.mp4` mẫu), `ffmpeg`, `remotion`, `motion`, `motion-canvas`, `gsap-*`, `react-three-fiber`, `drei`, `postprocessing`, `rapier`, `howler`, `mediabunny`, `svgo`, `graphify`, `satori`, `ponytail`, cùng bộ kỹ năng engineering & workflow.
- **5 Custom Subagents** (`config/agents/`): `code-reviewer`, `motion-reviewer`, `security-auditor`, `test-engineer`, `web-performance-auditor`.
- **7 References** (`config/references/`): checklists & patterns (`accessibility`, `definition-of-done`, `observability`, `orchestration`, `performance`, `security`, `testing`).
- **1 Plugin** (`config/plugins/agent-skills/`).
- **Cấu hình** (`config/config.json`, `config/mcp_config.json`, `config/projects/`).

## Cách khôi phục (Restore)

Chạy lệnh sau trong PowerShell trên Windows để khôi phục lại vào `C:\Users\PC\.gemini\config`:

```powershell
git clone https://github.com/ghostk12081995-stack/antigravity-knowledge-backup.git
cd antigravity-knowledge-backup
.\restore.ps1
```

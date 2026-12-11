---
id: 01M9D1R62MKE69KEH12Z58V2DR
name: export-real-file-check
description: 本项目“测试证明不足”类问题的做法
type: lessons
owner: project-tech-lead
schema: 1
provenance: human-decision
resident: false
---
遇到的问题：导出功能只看了接口返回 200 就算通过，实际下载的文件是空的。
以后的交付：凡是导出、下载类功能，验收时要打开真实生成的文件，核对行数和表头。

# 階段完成與發布

每完成一個階段，依使用者授權直接執行以下流程，除非使用者另有指示。

1. 更新 README.md 的階段紀錄，寫明台灣日期、交付內容、驗證結果與必要的操作變更。
2. 同步 origin/main，保留其他人的變更。執行 npm run build 與本階段相關測試，修正失敗後再發布。
3. 僅提交本階段檔案與 README.md。檢查 git diff --cached --check，提交後立即執行 git push origin HEAD:main，由 Cloudflare Pages 自動部署。不要強制推送或跳過建置。
4. 核對遠端 main 的提交及 https://a-chang.org/ 上的改動，回報提交、正式網址與驗證結果。若推送或部署失敗，排查後重試，未確認上線時明確說明。

# 分享會收件設定

若需在活動前驗證伺服器寫入，先建立同樣 43 欄的 ReceiptTests 工作表。暫時將 SHEETS_TEST_ON_START 設為 1，重新部署後核對伺服器日誌中的 ReceiptTests confirmed 識別碼與測試分頁 C 欄。每次啟動都會新增一筆虛擬資料，驗證後移除該變數。此測試不開放公開表單或變更正式時段，僅檢查伺服器至試算表的寫入。

建立私人 Google 試算表，將工作表命名為 Responses。在 A1 貼上下列以 Tab 分隔的標題，確認最後一欄為 AQ。

```
timestamp	task	name	email	org	profession	mode	vote1	vote2	vote3	q1	q2	q3	q4	q5	q6	q7	q8	q9	q10	q11	q12	q13	q14	q15	q16	q17	q18	q19	q20	q21	q22	q23	q24	q25	q26	q27	q28	q29	q30	q31	comment	nationalId
```

在 Google Cloud 啟用 Sheets API。使用專用服務帳戶，只將此試算表分享給該帳戶作為編輯者。將以下兩項放在部署環境的執行階段秘密設定，切勿提交金鑰。

- GOOGLE_SHEET_ID 為試算表網址中 /d/ 和 /edit 之間的識別碼。
- GOOGLE_SERVICE_ACCOUNT_JSON 為服務帳戶 JSON，保留 private_key 內的換行跳脫字元。

重新部署後依 2026 年 12 月 18 日台灣時間開放。缺少任一設定時維持預覽。時間戳採 UTC。上線前請確認個資告知、存取限制及流量限制。此版本未驗證填表人身分，重複投票需由主辦方核對。

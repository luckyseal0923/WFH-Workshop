// Bind to the workshop spreadsheet. Only the deployed server confirms writes.
function doPost(e) {
  const result = value => ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON)
  try {
    const body = e.postData.contents
    if (body.length > 32000) return result({ok:false})
    const {id, row, test} = JSON.parse(body)
    if (!/^[a-f0-9-]{36}$/.test(id) || !Array.isArray(row) || row.length !== 43 ||
        typeof test !== 'boolean') return result({ok:false})
    const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, body, Utilities.Charset.UTF_8)
      .map(n => ('0'+(n&255).toString(16)).slice(-2)).join('')
    const check = UrlFetchApp.fetch('https://115conference.wfhai.org/api/confirm-write', {
      method:'post', contentType:'text/plain', payload:digest,
      followRedirects:false, muteHttpExceptions:true
    })
    if (check.getResponseCode() !== 204) return result({ok:false})
    const sheet=SpreadsheetApp.openById('YOUR_SPREADSHEET_ID')
      .getSheetByName(test?'ReceiptTests':'Responses')
    const lock=LockService.getScriptLock()
    lock.waitLock(20000)
    try {
      const values=row.map(v=>typeof v==='string' && v!=='' ? "'"+v : v)
      sheet.appendRow(values)
      SpreadsheetApp.flush()
      const saved=sheet.getRange(sheet.getLastRow(),1,1,43).getValues()[0]
      if (!row.every((v,i)=>saved[i]===v)) return result({ok:false})
    } finally { lock.releaseLock() }
    return result({ok:true,id})
  } catch (_) { return result({ok:false}) }
}

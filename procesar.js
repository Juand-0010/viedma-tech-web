// Los documentos se leen en un trabajador local sin peticiones de datos.
onmessage = async ({data:d}) => {
  try {
    if (d.pdf) {
      importScripts('pdf-lib.min.js')
      const create = () => PDFLib.PDFDocument.create()
      const out = await create()
      for (const file of d.pdf) {
        const src = typeof file === 'string' ? await create() : await PDFLib.PDFDocument.load(await file.arrayBuffer())
        if (typeof file === 'string') src.addPage().drawText(file,{x:64,y:700})
        if (!src.getPageCount() || src.getPageCount()+out.getPageCount()>200) throw Error()
        for (const page of await out.copyPages(src,src.getPageIndices())) out.addPage(page)
      }
      postMessage({bytes:await out.save(),pages:out.getPageCount()})
      return
    }
    importScripts('exceljs.min.js')
    const book = new ExcelJS.Workbook()
    if(d.file){
      await book.xlsx.load(await d.file.arrayBuffer())
      const sheet = book.worksheets[0]
      if(!sheet || sheet.rowCount<2 || sheet.rowCount>5001 || sheet.columnCount>60 || sheet.rowCount*sheet.columnCount>150000) throw Error()
      const rows=[]
      sheet.eachRow((row,n)=>{
        const values=Array.from({length:sheet.columnCount},(_,i)=>{
          const cell=row.getCell(i+1)
          const val=cell.type===ExcelJS.ValueType.Formula?cell.result:cell.value
          if(val instanceof Date)return val.toISOString()
          if(val?.richText)return cell.text
          return val?.text ?? val?.error ?? val ?? ''
        })
        if(n===1 || values.some(v=>String(v).trim())) rows.push(values)
      })
      if(!sheet.getRow(1).hasValues || rows.length<2)throw Error()
      postMessage({rows})
    }else{
      const s=book.addWorksheet('Cruce')
      s.addRows(d.rows)
      s.getRow(1).font={bold:true}
      s.columns.forEach(c=>c.width=24)
      postMessage({bytes:await book.xlsx.writeBuffer()})
    }
  }catch{postMessage({error:true})}
}

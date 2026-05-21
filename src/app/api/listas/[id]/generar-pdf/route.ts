import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { jsPDF } from 'jspdf'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id: listaId } = await params
    const supabase = await createClient()
    const adminClient = createAdminClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { data: lista, error: listaError } = await supabase
      .from('listas_rifas')
      .select('*')
      .eq('id', listaId)
      .single()

    if (listaError || !lista) {
      return NextResponse.json({ error: 'Lista no encontrada' }, { status: 404 })
    }

    const datosPdf = lista.datos_pdf as {
      nombre_organizador?: string
      telefono?: string
      premios?: { titulo: string }[]
      datos_adicionales?: string
    } || {
      nombre_organizador: '',
      telefono: '',
      premios: [],
      datos_adicionales: '',
    }

    const bucketName = 'pdfs-listas'
    const { data: bucketData } = await adminClient.storage.getBucket(bucketName)
    if (!bucketData) {
      const { error: bucketError } = await adminClient.storage.createBucket(bucketName, {
        public: true,
      })
      if (bucketError && !bucketError.message.includes('already exists')) {
        console.error('Error creating bucket:', bucketError)
      }
    }

    const generatedPdfs: string[] = []

    // Helper function to render a single lista page onto a jsPDF document
    const renderListaPage = (doc: jsPDF, numSerie: number) => {
      const pageWidth = 210
      const marginLeft = 20
      const marginRight = 190
      const contentWidth = marginRight - marginLeft
      let y = 0

      // ===== BORDER =====
      doc.setDrawColor(0, 0, 0)
      doc.setLineWidth(1.5)
      doc.rect(10, 10, pageWidth - 20, 277)

      // ===== HEADER: Title =====
      y = 25
      doc.setFontSize(26)
      doc.setFont('helvetica', 'bolditalic')
      doc.text(`\u00A1Gran rifa!`, pageWidth / 2 - 15, y, { align: 'center' })

      // NRO label (top right)
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.text('NRO', marginRight - 5, 20, { align: 'right' })
      // Serie number box
      doc.setLineWidth(0.5)
      doc.rect(marginRight - 22, 22, 18, 10)
      doc.setFontSize(12)
      doc.text(String(numSerie), marginRight - 13, 29, { align: 'center' })

      // ===== A BENEFICIO DE =====
      y = 35
      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      doc.text('A BENEFICIO DE', pageWidth / 2, y, { align: 'center' })

      y = 42
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      const descripcion = lista.descripcion || datosPdf.nombre_organizador || lista.titulo
      const descLines = doc.splitTextToSize(descripcion, contentWidth - 20)
      doc.text(descLines, pageWidth / 2, y, { align: 'center' })
      y += descLines.length * 5

      // ===== VALOR NÚMERO =====
      y += 3
      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      doc.text(`VALOR NÚMERO $${lista.precio_numero.toLocaleString('es-CL')} C/U`, pageWidth / 2, y, { align: 'center' })

      // ===== PREMIOS =====
      y += 8
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text('PREMIOS', pageWidth / 2, y, { align: 'center' })
      y += 6

      const premios = datosPdf.premios || []
      if (premios.length > 0) {
        doc.setFontSize(9)
        doc.setFont('helvetica', 'normal')

        const midPoint = Math.ceil(premios.length / 2)
        const col1Premios = premios.slice(0, midPoint)
        const col2Premios = premios.slice(midPoint)

        const col1X = marginLeft + 5
        const col2X = pageWidth / 2 + 5
        const lineHeight = 5.5

        const maxRows = Math.max(col1Premios.length, col2Premios.length)

        for (let i = 0; i < maxRows; i++) {
          const rowY = y + i * lineHeight

          if (i < col1Premios.length) {
            doc.text(`${i + 1}.-  ${col1Premios[i].titulo}`, col1X, rowY)
          }
          if (i < col2Premios.length) {
            const premioNum = midPoint + i + 1
            doc.text(`${premioNum}.- ${col2Premios[i].titulo}`, col2X, rowY)
          }
        }

        y += maxRows * lineHeight + 5
      } else {
        y += 5
        doc.setFontSize(9)
        doc.setFont('helvetica', 'italic')
        doc.text('Sin premios definidos', pageWidth / 2, y, { align: 'center' })
        y += 8
      }

      // ===== TABLE: NOMBRE / TELÉFONO =====
      y += 3

      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      const nombreX = marginLeft + 45
      const telefonoX = marginRight - 25
      doc.text('NOMBRE', nombreX, y, { align: 'center' })
      doc.text('TELÉFONO', telefonoX, y, { align: 'center' })
      y += 4

      const numRows = lista.numeros_por_lista
      const rowHeight = Math.min(14, Math.max(8, (245 - y) / numRows))
      doc.setFontSize(10)

      for (let i = 1; i <= numRows; i++) {
        const rowY = y + (i - 1) * rowHeight

        doc.setFont('helvetica', 'bold')
        doc.text(String(i), marginLeft + 5, rowY + rowHeight * 0.65)

        doc.setLineWidth(0.3)
        doc.setDrawColor(0, 0, 0)
        const nameLineStart = marginLeft + 15
        const nameLineEnd = pageWidth / 2 + 20
        doc.line(nameLineStart, rowY + rowHeight * 0.75, nameLineEnd, rowY + rowHeight * 0.75)

        const phoneLineStart = pageWidth / 2 + 28
        const phoneLineEnd = marginRight - 5
        doc.line(phoneLineStart, rowY + rowHeight * 0.75, phoneLineEnd, rowY + rowHeight * 0.75)
      }

      y = y + numRows * rowHeight + 5

      // ===== FOOTER =====
      const footerY = Math.max(y, 260)

      if (lista.fecha_sorteo) {
        doc.setFontSize(8)
        doc.setFont('helvetica', 'normal')
        const fechaDate = new Date(lista.fecha_sorteo)
        const fechaFormateada = fechaDate.toLocaleDateString('es-CL', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })

        let footerText = `A realizarse el día ${fechaFormateada}`
        if (datosPdf.datos_adicionales) {
          footerText += `, ${datosPdf.datos_adicionales}`
        }

        const footerLines = doc.splitTextToSize(footerText, contentWidth - 10)
        doc.text(footerLines, pageWidth / 2, footerY, { align: 'center' })
      } else if (datosPdf.datos_adicionales) {
        doc.setFontSize(8)
        doc.setFont('helvetica', 'normal')
        const footerLines = doc.splitTextToSize(datosPdf.datos_adicionales, contentWidth - 10)
        doc.text(footerLines, pageWidth / 2, footerY, { align: 'center' })
      }

      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.text('GRACIAS POR SU COOPERACIÓN', pageWidth / 2, 280, { align: 'center' })
    }

    // ===== Generate individual PDFs =====
    for (let numSerie = 1; numSerie <= lista.total_listas; numSerie++) {
      const doc = new jsPDF()
      renderListaPage(doc, numSerie)

      const pdfOutput = doc.output('arraybuffer')
      const pdfFileName = `${listaId}/lista_${numSerie}.pdf`

      const { error: uploadError } = await adminClient.storage
        .from(bucketName)
        .upload(pdfFileName, pdfOutput, {
          contentType: 'application/pdf',
          upsert: true,
        })

      if (uploadError) {
        console.error('Error uploading PDF:', uploadError)
        continue
      }

      const { data: publicUrlData } = adminClient.storage
        .from(bucketName)
        .getPublicUrl(pdfFileName)

      generatedPdfs.push(publicUrlData.publicUrl)
    }

    // ===== Generate combined PDF (all lists in one file) =====
    const combinedDoc = new jsPDF()
    for (let numSerie = 1; numSerie <= lista.total_listas; numSerie++) {
      if (numSerie > 1) {
        combinedDoc.addPage()
      }
      renderListaPage(combinedDoc, numSerie)
    }

    const combinedOutput = combinedDoc.output('arraybuffer')
    const combinedFileName = `${listaId}/todas_listas.pdf`

    const { error: combinedUploadError } = await adminClient.storage
      .from(bucketName)
      .upload(combinedFileName, combinedOutput, {
        contentType: 'application/pdf',
        upsert: true,
      })

    let urlTodas = ''
    if (combinedUploadError) {
      console.error('Error uploading combined PDF:', combinedUploadError)
    } else {
      const { data: combinedUrlData } = adminClient.storage
        .from(bucketName)
        .getPublicUrl(combinedFileName)
      urlTodas = combinedUrlData.publicUrl
    }

    const { error: updateError } = await supabase
      .from('listas_rifas')
      .update({ url_pdf: generatedPdfs[0] })
      .eq('id', listaId)

    if (updateError) {
      console.error('Error updating lista url_pdf:', updateError)
    }

    return NextResponse.json({
      success: true,
      urls: generatedPdfs,
      url_todas: urlTodas,
      total_listas: lista.total_listas,
    })
  } catch (error) {
    console.error('[POST /api/listas/[id]/generar-pdf]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id: listaId } = await params
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { data: lista, error: listaError } = await supabase
      .from('listas_rifas')
      .select('url_pdf, datos_pdf, titulo, total_listas, precio_numero, numeros_por_lista, fecha_sorteo')
      .eq('id', listaId)
      .single()

    if (listaError || !lista) {
      return NextResponse.json({ error: 'Lista no encontrada' }, { status: 404 })
    }

    return NextResponse.json({
      url_pdf: lista.url_pdf,
      datos_pdf: lista.datos_pdf,
      titulo: lista.titulo,
      total_listas: lista.total_listas,
      precio_numero: lista.precio_numero,
      numeros_por_lista: lista.numeros_por_lista,
      fecha_sorteo: lista.fecha_sorteo,
    })
  } catch (error) {
    console.error('[GET /api/listas/[id]/generar-pdf]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
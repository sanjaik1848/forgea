import { NextRequest, NextResponse } from 'next/server'

const JUDGE0_URL =
  'https://ce.judge0.com/submissions?base64_encoded=false&wait=true'

const languageMap: Record<string, number> = {
  javascript: 93, // Node.js 18
  python: 71, // Python 3.8
  java: 62, // Java (OpenJDK 13)
  cpp: 54, // C++ (GCC 9.2)
}

export async function POST(req: NextRequest) {
  try {
    const { language, code, stdin } = await req.json()

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'No code provided' },
        { status: 400 }
      )
    }

    const languageId = languageMap[language]

    if (!languageId) {
      return NextResponse.json(
        { error: `Language "${language}" is not supported yet.` },
        { status: 400 }
      )
    }

    const response = await fetch(JUDGE0_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        source_code: code,
        language_id: languageId,
        stdin: stdin || '',
      }),
    })

    const data = await response.json()

    const stdout = data.stdout || ''
    const stderr = data.stderr || ''
    const compileOutput = data.compile_output || ''
    const status = data.status?.description || 'Unknown status'

    const combinedOutput =
      [stdout, stderr, compileOutput].filter(Boolean).join('\n') || status

    return NextResponse.json({
      output: combinedOutput,
      status,
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to execute code' },
      { status: 500 }
    )
  }
}


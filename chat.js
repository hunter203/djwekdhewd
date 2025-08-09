exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) }
  }

  try {
    const body = JSON.parse(event.body || "{}")
    const messages = body.messages || []
    const userMsg = (messages[messages.length - 1]?.content || '').toLowerCase()

    const OPENAI_API_KEY = process.env.OPENAI_API_KEY

    if (OPENAI_API_KEY) {
      const systemPrompt = "You are a GAAP research assistant. Cite relevant ASC topics with short explanations and include section numbers when confident. Keep answers concise."
      const payload = {
        model: "gpt-4o-mini",
        messages: [{ role: "system", content: systemPrompt }, ...messages]
      }

      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify(payload)
      })
      const j = await r.json()
      const reply = j.choices?.[0]?.message?.content ?? "Sorry, I couldn't compose a reply."
      return { statusCode: 200, body: JSON.stringify({ reply }) }
    }

    // No OpenAI key: simple keyword matcher
    const fs = await import('fs')
    const path = await import('path')
    const file = path.resolve(process.cwd(), 'data', 'gaap.json')
    const text = fs.readFileSync(file, 'utf-8')
    const gaap = JSON.parse(text)

    let hits = []
    for (const item of gaap) {
      const hay = (item.title + ' ' + item.keywords.join(' ') + ' ' + (item.summary || '')).toLowerCase()
      if (userMsg.split(/\W+/).some(tok => tok.length > 3 && hay.includes(tok))) {
        hits.push(item)
      }
    }
    hits = hits.slice(0, 4)

    const reply = hits.length
      ? "Here are potentially relevant GAAP areas:\n\n" + hits.map(h => `• ${h.title} — ${h.summary}\n  Ref: ${h.reference}`).join('\n\n') + "\n\n(No API key set, using local keyword matches.)"
      : "I couldn't find a close local match. Try keywords like 'leases', 'revenue', 'inventory', or set OPENAI_API_KEY to enable full answers."

    return { statusCode: 200, body: JSON.stringify({ reply }) }
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message || 'Unexpected error' }) }
  }
}

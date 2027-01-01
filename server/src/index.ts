import path from 'node:path'
import express from 'express'

const app = express()
const port = Number(process.env.PORT) || 3000

app.get('/api/health', (req, res) => {
  res.json({ message: 'サーバーとつながりました' })
})

const clientDist = path.join(import.meta.dirname, '../../client/dist')
app.use(express.static(clientDist))

app.listen(port, () => {
  console.log(`サーバー起動：http://localhost:${port}`)
})
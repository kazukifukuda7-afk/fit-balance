import express from 'express'

const app = express()
const port = 3000

app.get('/api/health', (req, res) => {
  res.json({ message: 'サーバーとつながりました' })
})

app.listen(port, () => {
  console.log(`サーバー起動：http://localhost:${port}`)
})
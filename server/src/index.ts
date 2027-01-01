import { createApp } from './app.ts'
import { resetSample } from './sample.ts'

const port = Number(process.env.PORT) || 3000

// 公開先では起動のたびに記録が消えるので、架空の20人を入れ直す
if (process.env.NODE_ENV === 'production') resetSample()

createApp().listen(port, () => {
  console.log(`サーバー起動：http://localhost:${port}`)
})

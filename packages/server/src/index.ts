import 'dotenv/config'
import { env } from './lib/env.js'
import { createApp } from './app.js'

const app = createApp()

app.listen(env.PORT, () => {
  console.log(`quizme server listening at http://localhost:${env.PORT}`)
})

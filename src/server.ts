import app from './app'
import { PORT, BASE_URL } from './config'

app.listen(PORT, () => {
  console.log(`Shortly running at ${BASE_URL}`)
})

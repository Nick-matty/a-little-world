import { QuietScreen } from '../components/ui/QuietScreen'

export default function NotFoundPage() {
  return (
    <QuietScreen
      eyebrow="404"
      title="This page isn't part of the story."
      body="The address may be mistyped, or the page may have moved. The studio is a good place to start again."
      actionLabel="Go to the studio"
      actionTo="/"
    />
  )
}

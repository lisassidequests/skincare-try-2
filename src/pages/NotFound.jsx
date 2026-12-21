import { SearchX } from 'lucide-react'
import { Button, EmptyState } from '../components/ui'

export default function NotFound({ what = 'page' }) {
  return (
    <EmptyState icon={SearchX} title={`We couldn't find that ${what}`} action={<Button to="/">Go home</Button>}>
      It may have been deleted, or the link is wrong.
    </EmptyState>
  )
}

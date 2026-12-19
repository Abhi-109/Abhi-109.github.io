import { ArrowUpRight, Home } from 'lucide-react'
import { DetailMissing } from '../components/ui/DetailMissing'
import { PillButton } from '../components/ui/PillButton'

export function NotFoundPage() {
  return (
    <DetailMissing
      eyebrow="Page not found"
      title="This page does not exist."
      body="That address does not match a page on this site. Go back home, or pick up from the projects section."
    >
      <PillButton
        label="Back to home"
        to="/"
        variant="solid"
        icon={<Home size={15} strokeWidth={1.9} />}
      />
      <PillButton
        label="See the projects"
        to="/#projects"
        variant="outline"
        icon={<ArrowUpRight size={15} strokeWidth={1.9} />}
      />
    </DetailMissing>
  )
}

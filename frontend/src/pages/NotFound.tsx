import { Link } from 'react-router'
import { EmptyState } from '../components/States'

export default function NotFound() {
  return (
    <div className="px-5 py-16">
      <EmptyState
        title="This page isn’t in the notebook"
        action={
          <Link to="/" className="btn btn-primary">
            Back home
          </Link>
        }
      >
        The link may be old, or the recipe was removed.
      </EmptyState>
    </div>
  )
}

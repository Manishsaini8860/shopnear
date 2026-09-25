import { useState } from 'react'
import { dataService } from '../../services/dataService'
import { CloseIcon } from './Icons'

export function AccessBanner() {
  const [dismissed, setDismissed] = useState(false)

  if (!dataService.isSupabasePending || dismissed) {
    return null
  }

  return (
    <aside className="access-banner" aria-label="Database Status">
      <div className="access-banner-inner">
        <span className="access-banner-badge">Pending Manual Supabase Setup</span>
        <span className="access-banner-text">
          Operating in local architecture preview mode with persistent state. Remote database operations will synchronize once manual Supabase setup is completed.
        </span>
        <button
          type="button"
          className="access-banner-close"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss status message"
        >
          <CloseIcon size={14} />
        </button>
      </div>
    </aside>
  )
}


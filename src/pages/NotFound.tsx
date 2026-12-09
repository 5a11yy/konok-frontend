import { Link } from 'react-router-dom'
import { MountainSnow } from 'lucide-react'
import { Button, EmptyState } from '../components/ui'
import { t } from '../lib/i18n'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <EmptyState
        icon={<MountainSnow className="size-7" />}
        title={t('nf.title')}
        text={t('nf.text')}
        action={
          <Link to="/">
            <Button>{t('common.home')}</Button>
          </Link>
        }
      />
    </div>
  )
}

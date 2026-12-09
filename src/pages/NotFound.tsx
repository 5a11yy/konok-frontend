import { Link } from 'react-router-dom'
import { MountainSnow } from 'lucide-react'
import { Button, EmptyState } from '../components/ui'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <EmptyState
        icon={<MountainSnow className="size-7" />}
        title="Тропа не найдена"
        text="Такой страницы нет. Возможно, ссылка устарела."
        action={
          <Link to="/">
            <Button>На главную</Button>
          </Link>
        }
      />
    </div>
  )
}

import Icon from '../icons.jsx'

// Кружок профиля: фото из Google или первая буква имени.
// Золотое кольцо и зелёная точка — «вы в аккаунте», как в WhatsApp. Для гостя — значок человечка.
export default function Avatar({ user, className = '' }) {
  if (!user) return <span className={'av guest ' + className}><Icon n="user" /></span>
  const first = (String(user.name || '').trim()[0] || 'S').toUpperCase()
  return (
    <span className={'av on ' + className}>
      {user.photo ? <img src={user.photo} alt="" referrerPolicy="no-referrer" /> : first}
    </span>
  )
}

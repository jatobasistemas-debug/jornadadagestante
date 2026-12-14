import {redirect} from 'next/navigation';
import {monthlyEnabled} from '@/lib/monthly-preview';
export default function Page(){const slug=process.env.BRANCA_DIAS_CLINIC_SLUG;redirect(slug&&monthlyEnabled(slug)?'/'+slug+'/gestante/comunicacoes':'/acesso')}

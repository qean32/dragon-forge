import { useParams } from 'react-router-dom';
import { useGetRequest } from '@/lib/hook';
import type { User } from '@/model';
import { userService } from '@/service';
import { Layout } from '@/component/main';
import { CardCatalog } from '@/component/widget/page/catalog';
import { ProfileHeader } from '@/component/widget/profile-header';

export const Profile = () => {
    const { id } = useParams();
    const userId = Number(id);

    const { result: user, error } = useGetRequest<{ id: number }, User>({
        fetch: (d) => userService.get(d.id),
        params: { id: userId },
    });

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Профиль', href: `/profile/${id}` },
            ]}
        >
            {error && <p className="text-sm text-dragon">Не удалось загрузить профиль</p>}
            {user && <ProfileHeader user={user} />}
            {Number.isFinite(userId) && userId > 0 && (
                <CardCatalog authorId={userId} className="mt-6 sm:mt-8" />
            )}
        </Layout>
    );
};

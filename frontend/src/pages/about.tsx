import {
    MainBanner,
    Carousel,
    WhyItMatters,
    ForAuthors,
    ForMasters,
    HowItWorks,
    LargeLogo,
    FeaturedAuthors,
} from '@/component/widget/page/main';
import darkAngel from '@/assets/picture/dark-angel.jpg';

export const About = () => (
    <main className="workspace">
        <MainBanner />
        <Carousel images={Array(17).fill(darkAngel)} />
        <WhyItMatters />
        <ForAuthors />
        <ForMasters />
        <HowItWorks />
        <LargeLogo />
        <FeaturedAuthors />
    </main>
);

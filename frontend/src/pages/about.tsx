import { MainBanner, Carousel, WhyItMatters, ForAuthors, ForMasters, HowItWorks, LargeLogo, FeaturedAuthors } from "@/component/widget/page/main";
import { Categories } from "./panel";


export const About = () => (
    <main className="workspace">
        <MainBanner />
        <Carousel />
        <WhyItMatters />
        <ForAuthors />
        <ForMasters />
        <HowItWorks />
        <Categories />
        <LargeLogo />
        <FeaturedAuthors />
    </main>
);

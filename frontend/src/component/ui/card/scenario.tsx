import { Link } from 'react-router-dom';
import { chapterCount } from '@/lib/func/scenario';
import { Scenario } from '@/model';

export const ScenarioCard = (scenario: Scenario) => {
    const { id, details, chapterCount: chapters } = scenario;

    return (
        <li>
            <Link to={'/scenarios/' + id}>
                <h2>{details.title}</h2>
                {details.description && <p>{details.description}</p>}
                <small>{chapterCount(chapters)}</small>
            </Link>
        </li>
    );
};

import React, { useState } from 'react';
import TopicCard from '../../CommonCard/TopicCard';
import axios from 'axios';
import ModelTopics from '../../CommonCard/ModelTopicsCard';
import { IoIosSearch } from 'react-icons/io';
import ClipLoader from 'react-spinners/ClipLoader';

const TopicsDisplay = () => {
    const [topics, setTopics] = useState(null);
    const [seenTitles, setSeenTitles] = useState([]);
    const [loading, setLoading] = useState(false); // Track loading state
    const [formData, setFormData] = useState({
        ifield: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const fetchTopics = async (e) => {
        e.preventDefault();
        setLoading(true);
        const inputText = 'Give dissertation topics related to ' + formData.ifield;
        try {
            const formData = {
                query: inputText
            };
            const response = await axios.post('http://localhost:5000/ai/topics', formData);
            const data = response.data;

            setTopics(data);
            const newSeenTitles = [
                ...seenTitles,
                ...data.model_response.map(topic => topic.title)
            ];
            setSeenTitles(newSeenTitles);
        } catch (error) {
            console.error('Error fetching topics:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleMore = async () => {
        try {
            const response = await axios.post('http://localhost:5000/ai/topics/more', {
                query:  formData.ifield, seen_titles: seenTitles
            });

            const data = response.data;

            setTopics(prevTopics => ({
                ...prevTopics,
                model_response: [...prevTopics.model_response, ...data.model_response]
            }));

            const newSeenTitles = [
                ...seenTitles,
                ...data.model_response.map(topic => topic.title)
            ];
            setSeenTitles(newSeenTitles);
        } catch (error) {
            console.error('Error fetching more topics:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='common-pg-contents'>
            <form onSubmit={fetchTopics} className={`topic-form ${topics ? 'shift-up' : ''}`}>
                <input 
                    type='text' 
                    placeholder='Enter field of interest' 
                    name='ifield' 
                    value={formData.ifield} 
                    onChange={handleChange} 
                />
                <button type='submit'>
                    <IoIosSearch id='topic-search' />
                </button>
            </form>

            {loading && (
                <div className='loader'>
                    <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} />
                </div>
            )}

            {topics && !loading && (
                <div className='topic-container'>
                    <div className='topic-model'>
                        <h2>Originals:</h2>
                        <div>
                            {topics.model_response ? (
                                topics.model_response.map((topic, index) => (
                                    <ModelTopics
                                        key={index}
                                        title={topic.title}
                                        description={topic.description}
                                    />
                                ))
                            ) : (
                                <p>No topics</p>
                            )}
                        </div>
                        <div className='topic-more-btn-div'><button onClick={handleMore} id='topic-more-btn'>More</button></div>
                    </div>

                    <div className='topic-dataset'>
                        <h2>DissertationHub Generated:</h2>
                        <div>
                            {topics.dataset_topics !== "No relevant topics found in dataset." ? (
                                topics.dataset_topics.map((topic, index) => (
                                    <TopicCard
                                        key={index}
                                        title={topic.Title}
                                        description={topic.Description}
                                        keywords={topic.Keywords}
                                        link={topic.Link}
                                    />
                                ))
                            ) : (
                                <p>{topics.dataset_topics}</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TopicsDisplay;

import json
from huggingface_hub import InferenceClient
import re
import os

# Retrieve environment variable
hugging_face_api_key = os.getenv('HUGGING_FACE_API_KEY')

# Load the dataset from a JSON file
with open('dissertation_topics_dataset.json', 'r') as f:
    dataset = json.load(f)

# Helper function to clean the input text
def clean_text(text):
    return re.sub(r'[^\w\s]', '', text.lower())

# Function to get topics from the dataset
def get_topics_from_dataset(query):
    cleaned_query = clean_text(query)
    matched_topics = []
    seen_titles = set()

    for entry in dataset:
        keywords_list = eval(entry['output']['Keywords'])  # Convert string to list
        cleaned_keywords = [clean_text(keyword) for keyword in keywords_list]

        if any(keyword in cleaned_query for keyword in cleaned_keywords):
            title = entry['output']['Title']
            if title not in seen_titles:
                matched_topics.append(entry['output'])
                seen_titles.add(title)

    return matched_topics

def parse_model_response_to_dict(response_text):
    """
    Parses the response text from the model and returns it as a list of dictionaries 
    with 'title' and 'description' keys.
    """
    # Remove unnecessary characters like asterisks (**)
    cleaned_response = re.sub(r'\*\*', '', response_text)

    # Split the response into individual topics based on numbering (1., 2., 3., etc.)
    topics = re.split(r'\d+\.\s+', cleaned_response.strip())

    # Remove empty entries and split into title and description
    parsed_topics = []
    for topic in topics:
        if topic:
            parts = topic.split(":", 1)  # Split into title and description at the first colon
            if len(parts) == 2:
                title, description = parts
                # Filter out general phrases like "Here are some dissertation topics..."
                if "here are" not in title.lower():
                    parsed_topics.append({
                        "title": title.strip(),
                        "description": description.strip()
                    })
    
    return parsed_topics
# Function to get topics from the LLaMA model
def get_topics_from_model(query):
    client = InferenceClient(api_key=hugging_face_api_key)
    response_text = ""
    for message in client.chat_completion(
        model="meta-llama/Llama-3.2-3B-Instruct",
        messages=[{"role": "user", "content": query}],
        max_tokens=500,
        stream=True,
    ):
        response_text += message.choices[0].delta.content
    return parse_model_response_to_dict(response_text)


# def get_more_topics_from_model(query, seen_titles):
#     client = InferenceClient(api_key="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")
#     response_text = ""

#     # Send the query to the model
#     for message in client.chat_completion(
#         model="meta-llama/Llama-3.2-3B-Instruct",
#         messages=[{"role": "user", "content": query}],
#         max_tokens=500,
#         stream=True,
#     ):
#         response_text += message.choices[0].delta.content

#     # Parse the model response
#     model_topics = parse_model_response_to_dict(response_text)

#     # Filter out already seen titles
#     filtered_topics = [
#         topic for topic in model_topics
#         if topic['title'] not in seen_titles
#     ]

#     return filtered_topics

from flask import jsonify, request
from Utility.topicsRecommendation import get_topics_from_dataset, get_topics_from_model

def handle_ai_topics():
    try:
        # Extracting the query from the request body
        user_query = request.json['inputText']

        # Fetching topics from both the dataset and LLaMA model
        dataset_topics = get_topics_from_dataset(user_query)
        model_response = get_topics_from_model(user_query)

        # Structuring the final output
        topics = {
            'dataset_topics': dataset_topics if dataset_topics else "No relevant topics found in dataset.",
            'model_response': model_response
        }

        # Returning the topics as a JSON response
        return jsonify(topics)

    except KeyError:
        return jsonify({"error": "Invalid input, 'query' key not found"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def handle_more_topics():
    try:
        # Extract the query and seen_titles from the request body
        user_query = request.json['inputText']
        
        # Fetch more topics from the model, filtering out seen titles
        model_topics = get_topics_from_model(user_query)

        # Return the filtered topics and the updated seen_titles
        return jsonify({
            'model_response': model_topics  # Only return filtered topics
        })

    except KeyError:
        return jsonify({"error": "Invalid input, 'query' or 'seen_titles' key not found"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500
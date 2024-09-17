from flask import Flask, jsonify, request, render_template
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)

# In-memory user profiles
user_profiles = {}

def update_user_profile(user_id, title, domain, author):
    # Initialize the user's profile if not already existing
    if user_id not in user_profiles:
        user_profiles[user_id] = {'titles': [], 'domains': [], 'authors': []}
    
    # Append the interacted book's attributes to the user's profile
    user_profiles[user_id]['titles'].append(title)
    user_profiles[user_id]['domains'].append(domain)
    user_profiles[user_id]['authors'].append(author)


# Load the CSV file with book details
df = pd.read_csv('post_graduation_books_details.csv')

# Fill NaN values with an empty string
df = df.fillna('')

# Combine title, domain, and authors into a single string for each book
df['combined_features'] = df.apply(lambda row: f"{row['Title']} {row['Domain']} {row['Authors']}", axis=1)

# Create a TF-IDF Vectorizer to convert the text data into numerical form
tfidf = TfidfVectorizer(stop_words='english')

# Fit and transform the combined features data
tfidf_matrix = tfidf.fit_transform(df['combined_features'])

# Calculate cosine similarity between all books
cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)

import re

def normalize_text(text):
    # Remove extra spaces and normalize text
    return re.sub(r'\s+', ' ', text.strip()).lower()

def get_recommendations(title=None, domain=None, author=None):
    # Filter the dataset based on user inputs
    search_query = df.copy()

    if title:
        title_cleaned = normalize_text(title)
        search_query = search_query[search_query['Title'].str.lower().str.contains(title_cleaned, na=False)]

    if domain:
        domain_cleaned = normalize_text(domain)
        search_query = search_query[search_query['Domain'].str.lower().str.contains(domain_cleaned, na=False)]

    if author:
        author_cleaned = normalize_text(author)
        # Normalize author column in the dataset for comparison
        search_query['normalized_authors'] = search_query['Authors'].apply(normalize_text)
        search_query = search_query[search_query['normalized_authors'].str.contains(author_cleaned, na=False)]
    
    if search_query.empty:
        return []

    # Combine the features for the filtered data
    search_query['combined_features'] = search_query.apply(lambda row: f"{row['Title']} {row['Domain']} {row['Authors']}", axis=1)
 
    # Transform the filtered data's combined features using the precomputed TF-IDF vectorizer
    tfidf_matrix_filtered = tfidf.transform(search_query['combined_features'])

    # Create a "query" based on user inputs (combining title, domain, author)
    query_features = f"{title or ''} {domain or ''} {author or ''}".strip()
    
    # If no query provided, default to the first book as the reference
    if not query_features:
        idx = 0
    else:
        # Transform the query into a vector
        query_vector = tfidf.transform([query_features])

        # Calculate the cosine similarity between the query and the filtered books
        query_sim = cosine_similarity(query_vector, tfidf_matrix_filtered)

        # Get the index of the book most similar to the query
        idx = query_sim[0].argmax()

    # Calculate cosine similarity for the filtered dataset using the selected reference book
    cosine_sim_filtered = cosine_similarity(tfidf_matrix_filtered, tfidf_matrix_filtered)

    # Get the pairwise similarity scores of all books with the reference book
    sim_scores = list(enumerate(cosine_sim_filtered[idx]))

    # Sort the books based on the similarity scores (highest to lowest)
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)

    # Get the indices of the 15 most similar books, excluding the reference book itself
    sim_scores = sim_scores[0:50]

    # Get the book indices relative to the filtered dataset
    book_indices = [i[0] for i in sim_scores]

    # Return the top similar books as a list of dictionaries
    return search_query.iloc[book_indices][['ISBN', 'Title', 'Domain', 'Authors', 'Link to Read', 'Image']].to_dict(orient='records')

def get_recommendations_for_user(user_id, cosine_sim=cosine_sim):
    if user_id not in user_profiles:
        return None

    # Get user's profile attributes
    profile_titles = ' '.join(user_profiles[user_id]['titles'])
    profile_domains = ' '.join(user_profiles[user_id]['domains'])
    profile_authors = ' '.join(user_profiles[user_id]['authors'])

    # Combine these preferences into a single string
    profile_combined = f"{profile_titles} {profile_domains} {profile_authors}"

    # Convert the profile into a TF-IDF vector
    profile_vector = tfidf.transform([profile_combined])

    # Calculate similarity between the user's profile and all books
    sim_scores = cosine_similarity(profile_vector, tfidf_matrix).flatten()

    # Get the top 10 book indices based on similarity
    sim_scores = sorted(enumerate(sim_scores), key=lambda x: x[1], reverse=True)
    book_indices = [i[0] for i in sim_scores[:10]]

    # Return the most similar books
    return df.iloc[book_indices][['ISBN', 'Title', 'Domain', 'Authors', 'Link to Read', 'Image']].to_dict(orient='records')


@app.route('/', methods=['GET', 'POST'])
def index():
    recommendations = []
    user_id = '1'  # Assuming user ID is passed, or default for testing
    
    if request.method == 'POST':
        data = request.get_json()
 
        title = data.get('title', '').strip()  
        author = data.get('author', '').strip()
        domain = data.get('domain', '').strip()
        # Get search-based recommendations

        recommendations = get_recommendations(title=title, domain=domain, author=author) or []
    else:
        # If no POST request (e.g., page load), show interest-based recommendations
        recommendations = get_recommendations_for_user(user_id=user_id) or []

    return jsonify(recommendations)

@app.route('/interact', methods=['POST'])
def interact():
    user_id = '1'
    title = request.form.get('title')
    domain = request.form.get('domain')
    author = request.form.get('author')
    
    # Update the user profile
    update_user_profile(user_id, title, domain, author)
    
    return "Interaction saved!"


if __name__ == '__main__':
    app.run(debug=True, host="localhost",port=5001)

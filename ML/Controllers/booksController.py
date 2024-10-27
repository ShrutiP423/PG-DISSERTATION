from flask import jsonify, request
from Utility.booksRecommendation import get_recommendations, get_recommendations_for_user

def handle_book_recommendations():
    recommendations = []  # Assuming user ID is passed, or default for testing
    data = request.get_json()

    if 'titles' in data or 'authors' in data or 'domains' in data:
        print('hi')
        titles = data.get('titles',[])
        authors = data.get('authors', [])
        domains = data.get('domains', [])
        print(titles, authors,domains)
        recommendations = get_recommendations_for_user(titles=titles, authors=authors, domains=domains) or []
    elif 'departmentName' in data:
        print('hey')
        domain = data.get('departmentName', '')
        title = ''
        author = ''
        recommendations = get_recommendations(title=title, domain=domain, author=author) or []
    else:
        # Get search-based recommendations
        print('hello')
      
        title = data.get('title', '').strip() 
        author = data.get('author', '').strip()
        domain = data.get('domain', '').strip()
        recommendations = get_recommendations(title=title, domain=domain, author=author) or []
    return jsonify(recommendations)

# def handle_user_profile():
#     user_id = request.form.get('userId')
#     title = request.form.get('title')
#     domain = request.form.get('domain')
#     author = request.form.get('author')
    
#     # Update the user profile
#     update_user_profile(user_id, title, domain, author)
    
#     return "Interaction saved!"
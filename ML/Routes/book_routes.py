from flask import Blueprint
from Controllers.booksController import handle_book_recommendations

book_blueprint = Blueprint('book', __name__)

@book_blueprint.route('/books', methods=['GET', 'POST'])
def books():
    return handle_book_recommendations()


# @book_blueprint.route('/interact', methods=['POST'])
# def interact():
#     return handle_user_profile()

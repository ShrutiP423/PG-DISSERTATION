from flask import Blueprint
from Controllers.topicsController import handle_ai_topics, handle_more_topics

topic_blueprint = Blueprint('topic', __name__)

@topic_blueprint.route('/get-topics', methods=['POST'])
def get_topics():
   print('Hello from get topics')
   return handle_ai_topics()

@topic_blueprint.route('/get-topics/more', methods=['POST'])
def get_more_topics():
   print('Hii from more topics')
   return handle_more_topics()
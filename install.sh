#!/bin/bash
git clone https://github.com/ec-uni/TEV
cd TEV
python3 -m venv .env 
source .env/bin/activate
pip install -r requirements.txt
python3 -m gunicorn -w 4 app:app

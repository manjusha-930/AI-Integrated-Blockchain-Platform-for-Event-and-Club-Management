import sys, json

data = json.loads(sys.argv[1])
forecast = {k: v * 1.1 for k,v in data.items()}  # increase 10% as dummy forecast
print(json.dumps(forecast))

const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("@module-federation/enhanced");
const path = require('path');

module.exports = {
	entry: './src/index.js',
	mode: "development",
	devServer: {
		static: {
			directory: path.join(__dirname, 'dist'),
		},
		port: 8001,
	},
	output: {
		publicPath: 'auto',
		clean: true,
	},
	module: {
		rules: [
			{
				test: /\.css$/,
				use: ['style-loader', 'css-loader'],
			},
			{
		        test: /\.m?js$/,
		        type: "javascript/auto",
		        resolve: {
		          fullySpecified: false,
		        },
		    },
			{
				test: /\.(js|jsx)$/,
				loader: 'babel-loader',
				exclude: /node_modules/,
				options: {
					presets: ['@babel/preset-env', '@babel/preset-react'],
					plugins: ['@babel/plugin-transform-runtime'],
				}

			}
		]
	},
	plugins: [
		new HtmlWebpackPlugin({
			template: './public/index.html'
		}),
		new ModuleFederationPlugin({
			name: 'HomeMFE',
			filename: 'remoteEntry.js',
			exposes: {
				"./HomeMFE": "./src/AppWrapper.js"
			},
			shared: {
				react: {
					singleton: true,
					requiredVersion: '^18.0.0'
				},
				"react-dom": {
					singleton: true,
					requiredVersion: '^18.0.0'
				}
			}
		})
	]
}
import * as styled from "./css/bindings"

import { FormEvent, useState } from "react"
import { AriaButton } from "./aria/aria-button"
import { useAuthActions } from "./providers/auth"

type AuthMode = "login" | "register"

interface AuthModalProps {
	isOpen: boolean
	onClose: () => void
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
	const [mode, setMode] = useState<AuthMode>("login")
	const [username, setUsername] = useState("")
	const [password, setPassword] = useState("")
	const [error, setError] = useState("")
	const [isLoading, setIsLoading] = useState(false)

	const { login, register } = useAuthActions()

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault()
		setError("")
		setIsLoading(true)

		try {
			const result =
				mode === "login"
					? await login({ username, password })
					: await register({ username, password })

			if (result.success) {
				setUsername("")
				setPassword("")
				setError("")
				onClose()
			} else {
				setError(result.error || "操作失败")
			}
		} catch {
			setError("发生未知错误")
		} finally {
			setIsLoading(false)
		}
	}

	const switchMode = (newMode: AuthMode) => {
		setMode(newMode)
		setError("")
	}

	if (!isOpen) return null

	return (
		<>
			<div
				className="fixed inset-0 z-1000 flex items-center justify-center bg-black/50"
				onClick={onClose}
			>
				<div
					className="w-80 p-6 rounded-32 bg-$base-color shadow-$depth-shadow"
					onClick={e => e.stopPropagation()}
				>
					<div className="flex justify-center items-center mb-6">
						<styled.TypographyCaps className="[color]-$hard-fill-color text-20">
							{mode === "login" ? "登录" : "注册"}
						</styled.TypographyCaps>
					</div>

					<form onSubmit={handleSubmit} className="flex flex-col gap-4">
						{error && (
							<div className="p-3 rounded-16 bg-red-50 [color]-red-500">
								<styled.TypographySmallSans>{error}</styled.TypographySmallSans>
							</div>
						)}

						<div className="flex flex-col gap-2">
							<styled.TypographySmallCaps className="[color]-$soft-fill-color">
								用户名
							</styled.TypographySmallCaps>
							<input
								type="text"
								value={username}
								onChange={e => setUsername(e.currentTarget.value)}
								className="h-$form-size px-4 rounded-1e3 bg-$gray-color
									shadow-$inset-hairline-shadow [color]-$fill-color
									focus:(bg-$base-color shadow-$inset-shadow) outline-none"
								placeholder="请输入用户名"
								autoFocus
							/>
						</div>

						<div className="flex flex-col gap-2">
							<styled.TypographySmallCaps className="[color]-$soft-fill-color">
								密码
							</styled.TypographySmallCaps>
							<input
								type="password"
								value={password}
								onChange={e => setPassword(e.currentTarget.value)}
								className="h-$form-size px-4 rounded-1e3 bg-$gray-color
									shadow-$inset-hairline-shadow [color]-$fill-color
									focus:(bg-$base-color shadow-$inset-shadow) outline-none"
								placeholder="请输入密码"
							/>
						</div>

						{mode === "login" ? (
							<div className="flex justify-center items-center h-20">
								<styled.TypographySmallSans className="[color]-$soft-fill-color">
									还没有账号？
									<span
										className="[color]-$anchor-blue cursor-pointer ml-2"
										onClick={() => switchMode("register")}
									>
										立即注册
									</span>
								</styled.TypographySmallSans>
							</div>
						) : (
							<div className="flex justify-center items-center h-20">
								<styled.TypographySmallSans className="[color]-$soft-fill-color">
									已有账号？
									<span
										className="[color]-$anchor-blue cursor-pointer ml-2"
										onClick={() => switchMode("login")}
									>
										立即登录
									</span>
								</styled.TypographySmallSans>
							</div>
						)}

						<AriaButton>
							<button
								type="submit"
								disabled={isLoading}
								className="w-full h-$form-size rounded-1e3 bg-$trim-color
									[color]-white font-bold shadow-$depth-shadow
									hover:bg-hsl(200,100%,55%) active:shadow-$inset-shadow
									disabled:(opacity-50 cursor-not-allowed)"
							>
								<styled.TypographyCaps>
									{isLoading ? "处理中..." : mode === "login" ? "登录" : "注册"}
								</styled.TypographyCaps>
							</button>
						</AriaButton>
					</form>
				</div>
			</div>
		</>
	)
}
